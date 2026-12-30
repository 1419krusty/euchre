/*
 * The screen: draws the game, handles taps, paces the computer players, and
 * saves after every move. Plain ES5 for iOS 12.
 */
(function (root) {
  'use strict';
  var E = root.Euchre, AI = root.EuchreAI, FACES = root.EuchreFaces, PARTY = root.EuchreParty;

  // Pace, in milliseconds.
  var THINK_LEAST = 1200;      // the others take a different time for each move
  var THINK_MOST = 2000;
  var SLOW_GAMES = 0.25;       // in one game out of four, just once, someone dawdles,
  var SLOW_CHANCE = 0.03;      // on any move, so it can come early or late in the game;
  var TEASE_AFTER = 2000;      // another player says so,
  var TEASE_STAYS = 2500;      // and there is time to read it before they move
  var LINGER = 800;            // the ring stays on whoever just bid before moving on
  var PASS_STAYS = 1600;       // longer when they say they pass, so it can be read first
  var AFTER_CALL = 2600;       // time to read who called trump
  var TRICK_STAYS = 3000;      // includes the last card sliding in
  var SLIDE = 600;             // a played card's trip to the table; style.css matches
  var DEAL_START = 700;        // before the first cards leave the deck
  var DEAL_PACKET = 620;       // each two or three cards; their trip is .55s in style.css
  var IGNORE_TAPS = 450;       // after the screen changes, so a double tap is harmless

  var SAVE_KEY = 'euchre-game-1';
  var NAMES = ['You', 'Pat', 'Bill', 'Rhonda', 'Perry', 'Clare', 'Chris'];   // in the order used by game.players
  var SUIT_NAMES = { S: 'Spades', H: 'Hearts', C: 'Clubs', D: 'Diamonds' };
  // Drawn rather than typed, because iOS can turn suit characters into emoji.
  var SUIT_PATHS = {
    S: 'M50 4C40 24 8 40 8 62c0 14 10 22 21 22 7 0 13-3 17-8-1 9-5 15-12 20h32c-7-5-11-11-12-20 4 5 10 8 17 8 11 0 21-8 21-22C92 40 60 24 50 4z',
    H: 'M50 94C40 78 6 58 6 32 6 17 17 8 29 8c10 0 17 6 21 15C54 14 61 8 71 8c12 0 23 9 23 24 0 26-34 46-44 62z',
    C: 'M50 5c-12 0-21 9-21 20 0 7 3 12 7 16-3-1-6-2-9-2C15 39 6 48 6 60s9 21 21 21c8 0 15-4 19-11-1 11-5 20-13 26h34c-8-6-12-15-13-26 4 7 11 11 19 11 12 0 21-9 21-21s-9-21-21-21c-3 0-6 1-9 2 4-4 7-9 7-16C71 14 62 5 50 5z',
    D: 'M50 3C42 20 26 38 12 50c14 12 30 30 38 47 8-17 24-35 38-47C74 38 58 20 50 3z'
  };

  var game = null;
  var calling = null;          // suit he picked, before saying alone or not
  var restarting = false;      // asking whether to start over
  var lingering = null;        // who has just bid, until the next turn begins
  var dealt = null;            // while dealing: how many packets are out
  var timer = null;
  var changedAt = 0;

  function nameAt(seat) { return NAMES[game.players[seat]]; }
  function faceAt(seat, sad) {
    return '<div class="face">' + (sad ? root.EuchreSadFaces : FACES)[game.players[seat]] + '</div>';
  }

  function el(id) { return document.getElementById(id); }
  function color(suit) { return suit === 'H' || suit === 'D' ? 'red' : 'black'; }

  function suitSvg(suit) {
    return '<svg class="' + color(suit) + '" viewBox="0 0 100 100"><path fill="currentColor" d="' +
      SUIT_PATHS[suit] + '"/></svg>';
  }

  function cardHtml(card, cls, action) {
    var rank = E.rankOf(card), suit = E.printedSuit(card);
    return '<div class="card ' + cls + '"' + (action ? ' data-do="' + action + '" data-arg="' + card + '"' : '') + '>' +
      '<div class="rank ' + color(suit) + '">' + (rank === 'T' ? '10' : rank) + '</div>' + suitSvg(suit) + '</div>';
  }

  function button(label, action, arg, suit) {
    return '<div class="button" data-do="' + action + '" data-arg="' + (arg || '') + '">' +
      (suit ? suitSvg(suit) : '') + label + '</div>';
  }

  /* ---- Saving ---- */

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(game)); } catch (e) { /* play on unsaved */ }
  }

  function load() {
    try {
      var g = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (g && g.phase && g.hands && g.hands.length === 4 && g.score && g.score.length === 2) {
        g.players = g.players || [0, 1, 2, 3];   // games saved before teams were drawn
        return g;
      }
    } catch (e) { /* fall through to a new game */ }
    return null;
  }

  /* ---- Drawing ---- */

  // Trump first, then the other suits with colors alternating.
  function sortedHand(hand, trump) {
    var order = trump
      ? [trump].concat({ S: ['H', 'C', 'D'], H: ['S', 'D', 'C'], C: ['D', 'S', 'H'], D: ['C', 'H', 'S'] }[trump])
      : ['S', 'H', 'C', 'D'];
    return hand.slice().sort(function (a, b) {
      var d = order.indexOf(E.suitOf(a, trump)) - order.indexOf(E.suitOf(b, trump));
      return d || E.power(b, trump) - E.power(a, trump);
    });
  }

  function drawTop() {
    var g = game, trump;
    if (g.trump) {
      trump = '<div class="label">' + (g.maker === 0 ? 'You called' : nameAt(g.maker) + ' called') +
        (g.alone ? ', alone' : '') + '</div>' +
        '<div class="suitname">' + suitSvg(g.trump) + SUIT_NAMES[g.trump] + '</div>';
    } else {
      trump = '<div class="label">Trump</div><div class="big">&ndash;</div>';
    }
    el('top').innerHTML =
      '<div class="box"><div class="label">Good Guys</div><div class="big">' + g.score[0] + '</div></div>' +
      '<div class="box"><div class="label">Bad Guys</div><div class="big">' + g.score[1] + '</div></div>' +
      '<div class="box trump">' + trump + '</div>' +
      '<div class="box"><div class="label">Our tricks</div><div class="big">' + g.tricks[0] + '</div></div>' +
      '<div class="box"><div class="label">Their tricks</div><div class="big">' + g.tricks[1] + '</div></div>';
  }

  function bidding() { return game.phase === 'bid1' || game.phase === 'bid2'; }

  function backs(n) {
    var html = '';
    for (var i = 0; i < n; i++) { html += '<div class="back" style="left:' + (i * 1.25) + 'rem"></div>'; }
    return html;
  }

  // How many cards a player has so far.
  function held(seat) {
    if (dealt === null) { return game.hands[seat].length; }
    return E.packets(game.dealer).slice(0, dealt).reduce(function (n, p) { return n + (p.seat === seat ? p.count : 0); }, 0);
  }

  // Whose picture has the yellow ring.
  function ringed() {
    if (lingering !== null) { return lingering; }
    return game.phase === 'trickEnd' || dealt !== null ? null : game.turn;
  }

  // Each player's face, name and pile. His own spot is empty unless he deals.
  function players() {
    return [0, 1, 2, 3].map(function (seat) {
      if (seat === 0) {
        return game.dealer === 0 ? '<div class="player s0' + (ringed() === 0 ? ' turn' : '') +
          '"><div class="name">You<div class="sub">Dealer</div></div></div>' : '';
      }
      var sub = [];
      if (game.dealer === seat) { sub.push('Dealer'); }
      if (game.sitting === seat) { sub.push('Sitting out'); }
      else if (bidding() && game.said[seat] === 'pass') { sub.push('Passed'); }
      return '<div class="player s' + seat + (ringed() === seat ? ' turn' : '') + (game.sitting === seat ? ' out' : '') +
        (game.dealer === seat ? ' dealing' : '') + '">' +
        faceAt(seat) +
        '<div class="name">' + nameAt(seat) + (sub.length ? '<div class="sub">' + sub.join('<br>') + '</div>' : '') + '</div>' +
        '<div class="pile">' + backs(held(seat)) + '</div></div>';
    });
  }

  // The deck sits where the turned-up card will be.
  function drawDealing() {
    return '<div class="cross bidding">' + players().join('') + '<div class="back deck at' + game.dealer + '"></div></div>' +
      '<div class="message">' + (game.dealer === 0 ? 'You are dealing' : nameAt(game.dealer) + ' is dealing') + '</div>';
  }

  // Picks a saying from something that changes from hand to hand but not during
  // one, so the words stay put when the screen is drawn again.
  function choose(sayings, extra) {
    var g = game, n = g.score[0] + g.score[1] + g.dealer + E.RANKS.indexOf(E.rankOf(g.upcard)) + extra;
    return sayings[n % sayings.length];
  }

  function passWords(seat, first) {
    var nines = game.hands[seat].filter(function (c) { return E.rankOf(c) === '9'; }).length;
    if (first && nines >= 3) { return 'Can I call<br>9s trump?'; }
    return choose(['Pass', 'I pass', 'Knock'], seat + (first ? 0 : 1));
  }

  // Whoever has just passed says so. The ring stays on them until the bubble
  // closes, so nothing draws the eye away while they talk.
  function passed() {
    var seat = lingering;
    if (!seat) { return ''; }                                  // nobody, or him
    // The dealer's pass opens round two, which clears what everyone said.
    var turnedDown = game.phase === 'bid2' && seat === game.dealer;
    if (!(turnedDown || game.said[seat] === 'pass')) { return ''; }
    return aside(seat, passWords(seat, turnedDown || game.phase === 'bid1'));
  }

  // A bubble that leaves the middle of the table clear.
  function aside(seat, words) {
    return '<div class="bubble ' + (seat === 2 ? 'aside' : 'b' + seat) + '">' + words + '</div>';
  }

  function drawBidding() {
    var g = game, first = g.phase === 'bid1', upSuit = E.printedSuit(g.upcard);
    var p = players(), html;
    // The turned-up card lies beside the dealer.
    html = '<div class="cross bidding">' + p[0] + p[1] + p[2] + p[3] +
      cardHtml(g.upcard, 'up at' + g.dealer + (first ? '' : ' down')) + passed() + '</div>';

    if (lingering !== null) { return html; }
    if (g.turn !== 0) {
      return html + '<div class="message">' + nameAt(g.turn) + ' is thinking&hellip;</div>';
    }
    var prompt, buttons;
    if (calling) {
      prompt = SUIT_NAMES[calling] + ' will be trump';
      buttons = button('Play With ' + nameAt(2), 'call', 'partner') + button('Go Alone', 'call', 'alone');
    } else if (first) {
      prompt = (g.dealer === 0 ? 'Pick up the ' : 'Order up the ') +
        SUIT_NAMES[upSuit].toLowerCase().slice(0, -1) + '?';
      buttons = button('Pass', 'pass') + button(g.dealer === 0 ? 'Pick It Up' : 'Order It Up', 'pick', upSuit);
    } else {
      prompt = E.mustCall(g) ? 'You must choose trump' : 'Choose trump, or pass';
      buttons = E.callableSuits(g).map(function (s) { return button(SUIT_NAMES[s], 'pick', s, s); }).join('') +
        (E.mustCall(g) ? '' : button('Pass', 'pass'));
    }
    return html + '<div class="ask"><div class="prompt">' + prompt + '</div><div class="buttons' + (g.phase === 'bid2' && !calling && !E.mustCall(g) ? ' four' : '') + '">' + buttons + '</div></div>';
  }

  function calledText() {
    var g = game, who = nameAt(g.maker);
    return (g.maker === 0 ? 'You called ' : who + ' called ') + SUIT_NAMES[g.trump] +
      (g.alone ? (g.maker === 0 ? ' and are going alone' : ' and is going alone') : '');
  }

  function justCalled() {
    return game.phase === 'play' && !game.played.length && !game.trick.length;
  }

  // What the caller says, in a bubble by their picture until the first card is
  // played.
  function bubble() {
    var g = game, suit = SUIT_NAMES[g.trump], sayings;
    if (g.maker === 0 || !(g.phase === 'discard' || justCalled())) { return ''; }
    if (g.risky) {                                             // hoping for some help
      sayings = [suit + ' from<br>my partner'];
    } else {
      sayings = ['Let\u2019s go<br>' + suit, 'How about<br>' + suit + '?', suit + '<br>sounds good'];
      // Only when there is a turned-up card to point at.
      if (g.trump === E.printedSuit(g.upcard)) { sayings.push('That\u2019s trump!'); }
    }
    return '<div class="bubble b' + g.maker + '">' + choose(sayings, 0) + '</div>';
  }

  // Another player hurries along whoever is taking too long. After that, nobody
  // is slow again for the rest of the game.
  function tease() {
    var g = game, others = [1, 2, 3].filter(function (seat) {
      // When the partner deals, their name takes up the room for seat 3's bubble.
      return seat !== g.turn && seat !== g.sitting && !(seat === 3 && bidding() && g.dealer === 2);
    });
    var seat = others[Math.floor(random() * others.length)];
    if (!seat) { return; }
    g.slow = false;
    save();
    document.querySelector('.cross').insertAdjacentHTML('beforeend', aside(seat, 'It\u2019s a<br>today game'));
  }

  function drawPlay() {
    var g = game, message, yours = false;
    var cards = g.trick.map(function (p) {
      return cardHtml(p.card, 'c' + p.seat + (g.phase === 'trickEnd' && g.trickWinner === p.seat ? ' won' : ''));
    }).join('');
    if (g.phase === 'trickEnd') {
      message = g.trickWinner === 0 ? 'You take the trick' : nameAt(g.trickWinner) + ' takes the trick';
    } else if (lingering !== null) {
      message = calledText();
    } else if (g.phase === 'discard' && g.turn === 0) {
      message = (g.maker === 0 ? '' : nameAt(g.maker) + ' ordered it up' + (g.alone ? ', alone' : '') + '. ') +
        'Tap a card to discard';
      yours = true;
    } else if (g.phase === 'discard') {
      message = calledText();
    } else if (g.turn === 0) {
      message = (justCalled() && g.maker !== 0 ? calledText() + '. ' : '') +
        (g.trick.length ? 'Your turn' : 'Your turn to lead');
      yours = true;
    } else {
      message = justCalled() ? calledText() : '';
    }
    return '<div class="cross">' + players().join('') + cards + bubble() + '</div>' +
      '<div class="message' + (yours ? ' yours' : g.phase === 'trickEnd' ? ' won' : '') + '">' + message + '</div>';
  }

  function drawHand() {
    var g = game, hand = el('hand');
    if (g.sitting === 0) {
      hand.className = '';
      hand.innerHTML = '<div class="note">' + nameAt(2) + ' is playing alone.<br>You sit this one out.</div>';
      return;
    }
    if (dealt !== null) {
      // Each card appears in its final place, so nothing shifts about.
      hand.className = '';
      hand.innerHTML = sortedHand(g.hands[0], null).map(function (c, i) { return cardHtml(c, i < held(0) ? '' : 'waiting'); }).join('');
      return;
    }
    var mine = g.turn === 0 && lingering === null && !restarting;
    var myPlay = mine && g.phase === 'play', myDiscard = mine && g.phase === 'discard';
    var legal = myPlay ? E.legalCards(g, 0) : g.hands[0];
    hand.className = g.hands[0].length > 5 ? 'six' : '';
    hand.innerHTML = sortedHand(g.hands[0], g.trump).map(function (c) {
      var ok = legal.indexOf(c) >= 0;
      return cardHtml(c, ok ? '' : 'dim', ok && myPlay ? 'play' : ok && myDiscard ? 'discard' : '');
    }).join('');
  }

  // What the hand was worth. Our two one-point sayings take turns as our score
  // goes up, so the words stay put if the screen is drawn again.
  function worth(g) {
    var us = g.result.team === 0, n = g.result.points;
    if (!us && n === 2) { return 'That\u2019s two for the bad guys'; }
    if (n > 1) { return (us ? 'We' : 'They') + ' get ' + n + ' points'; }
    return !us ? 'One they get' : g.score[0] % 2 ? 'One we get' : 'That\u2019s one for the good guys';
  }

  function drawResult() {
    var g = game, r = g.result, us = r.team === 0, over = g.phase === 'gameEnd', head, detail;
    var mood = PARTY.moodOf(g);
    var side = us ? 'We' : 'They';
    if (r.kind === 'euchre') {
      detail = us ? 'We euchred them' : 'They euchred us';
    } else {
      detail = r.kind === 'made' ? (g.alone ? nameAt(g.maker) + ' made it alone' : side + ' made it')
        : g.alone ? nameAt(g.maker) + ' took all five tricks alone' : side + ' took all five tricks';
    }
    if (over) {
      head = us ? 'We won the game!' : 'They won the game';
      detail = detail + '<br>Final score: ' + g.score[0] + ' to ' + g.score[1];
    } else {
      head = worth(g);
      if (mood) {
        detail += '<br>' + head;
        head = PARTY.title(mood);
      }
    }
    return PARTY.effects(mood) + '<div class="result">' + PARTY.scene(mood, faceAt(2, mood === 'euchred')) + '<div class="head ' + mood + '">' + head + '</div><div class="detail">' + detail + '</div>' +
      (over ? button('Play Again', 'again') : button('Next Hand', 'next')) + '</div>';
  }

  // Shown once at the start of each game, since the teams change.
  function drawTeams() {
    return '<div class="result"><div class="teams">' + faceAt(2) + '</div>' +
      '<div class="head">Your partner is ' + nameAt(2) + '</div>' +
      '<div class="detail">You are playing against ' + nameAt(1) + ' and ' + nameAt(3) + '</div>' +
      button('Start', 'begin') + '</div>';
  }

  function drawRestart() {
    return '<div class="result"><div class="head">Start a new game?</div>' +
      '<div class="detail">The score will go back to 0.</div><div class="choices">' +
      button('Keep Playing', 'keep') + button('New Game', 'again') + '</div></div>';
  }

  function draw() {
    var over = game.phase === 'handEnd' || game.phase === 'gameEnd' || game.fresh || restarting;
    document.body.className = over ? 'over' : '';
    drawTop();
    el('table').innerHTML = restarting ? drawRestart() : game.fresh ? drawTeams() : over ? drawResult() : dealt !== null ? drawDealing() : bidding() ? drawBidding() : drawPlay();
    drawHand();
    changedAt = Date.now();
  }

  // Slides the newest card from where it was held to its place on the table.
  function slide(seat, from) {
    var card = document.querySelector('.cross .c' + seat);
    if (!from) {
      var pile = document.querySelectorAll('.s' + seat + ' .back');
      // After the last card the pile is empty, so start from where it was.
      from = pile.length ? pile[pile.length - 1] : document.querySelector('.s' + seat + ' .pile');
      from = from.getBoundingClientRect();
    }
    glide([card], from, 0, 'sliding');
  }

  // Moves cards from one spot on the screen to where they are now, setting off
  // spread apart by `fan` so they can be counted on the way.
  function glide(cards, from, fan, cls) {
    cards.forEach(function (card, i) {
      var to = card.getBoundingClientRect();
      var scale = (from.width || to.width * 0.6) / to.width;
      card.style.transformOrigin = '0 0';
      card.style.transform = 'translate(' + (from.left + i * fan - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + scale + ')';
      card.style.zIndex = 3;
      card.getBoundingClientRect();            // makes the browser start from there
      card.classList.add(cls);
      card.style.transform = 'none';
      setTimeout(function () { card.style.zIndex = ''; }, SLIDE);
    });
  }

  // Sends out the next two or three cards, or turns up the top card.
  function dealMore() {
    var packet = E.packets(game.dealer)[dealt], before;
    if (!packet) {
      dealt = null;
      update();
      document.querySelector('.cross .up').classList.add('turning');
      return;
    }
    before = held(packet.seat);
    dealt++;
    update();
    var deck = document.querySelector('.deck').getBoundingClientRect();
    var cards = document.querySelectorAll(packet.seat === 0 ? '#hand .card' : '.s' + packet.seat + ' .back');
    glide([].slice.call(cards, before, before + packet.count), deck, deck.width * 0.45, 'dealt');
  }

  /* ---- Moving the game along ---- */

  function computerMove() {
    var seat = game.turn, playing = game.phase === 'play';
    if (bidding()) { lingering = seat; }
    AI.act(game, random);
    update();
    if (playing) { slide(seat); }
  }

  function schedule() {
    clearTimeout(timer);
    timer = null;
    var g = game;
    if (restarting || g.fresh) { return; }
    if (g.phase === 'handEnd' || g.phase === 'gameEnd') { return; }
    if (dealt !== null) {
      timer = setTimeout(dealMore, dealt ? DEAL_PACKET : DEAL_START);
    } else if (lingering !== null) {
      timer = setTimeout(function () { lingering = null; update(); }, bidding() && lingering !== 0 ? PASS_STAYS : LINGER);
    } else if (g.phase === 'trickEnd') {
      timer = setTimeout(function () { E.collect(game); update(); }, TRICK_STAYS);
    } else if (g.turn !== 0) {
      if (g.phase === 'discard' || justCalled()) {
        timer = setTimeout(computerMove, g.phase === 'discard' ? AFTER_CALL - LINGER : AFTER_CALL);
      } else if (g.slow && random() < SLOW_CHANCE) {
        timer = setTimeout(function () {
          tease();
          timer = setTimeout(computerMove, TEASE_STAYS);
        }, TEASE_AFTER);
      } else {
        timer = setTimeout(computerMove, THINK_LEAST + random() * (THINK_MOST - THINK_LEAST));
      }
    }
  }

  function update() { save(); draw(); schedule(); }

  function startGame() { game = E.newGame(random); game.fresh = true; game.slow = random() < SLOW_GAMES; calling = null; dealt = null; lingering = null; restarting = false; update(); }

  function random() {
    if (root.crypto && root.crypto.getRandomValues) {
      return root.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
    }
    return Math.random();
  }

  var actions = {
    pass: function () { E.pass(game); lingering = 0; },
    pick: function (suit) { calling = suit; },
    call: function (how) { var s = calling; calling = null; E.call(game, s, how === 'alone'); lingering = 0; },
    discard: function (card) { E.discard(game, card); },
    play: function (card) { E.play(game, card); },
    next: function () { E.nextHand(game, random); dealt = 0; },
    again: startGame,
    begin: function () { game.fresh = false; dealt = 0; },
    restart: function () { restarting = true; },
    keep: function () { restarting = false; }
  };

  function tap(target) {
    var action = target.getAttribute('data-do');
    // Restart sits apart from everything else and only asks a question.
    if (action !== 'restart' && Date.now() - changedAt < IGNORE_TAPS) { return; }
    var from = action === 'play' ? target.getBoundingClientRect() : null;
    actions[action](target.getAttribute('data-arg'));
    if (action !== 'again') { update(); }
    if (from) { slide(0, from); }
  }

  /* ---- Touch ----
   * Handled directly rather than through "click", which iOS drops when a finger
   * rests too long or slides a little. Blocking the default also stops zooming,
   * scrolling and the long-press menu.
   */
  function actionTarget(node) {
    while (node && node.getAttribute) {
      if (node.getAttribute('data-do')) { return node; }
      node = node.parentNode;
    }
    return null;
  }

  var touches = {};

  function release(id) {
    var t = touches[id];
    delete touches[id];
    if (t) { t.target.classList.remove('pressed'); }
    return t;
  }

  function listen(name, fn) { document.addEventListener(name, fn, { passive: false }); }

  listen('touchstart', function (e) {
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i], target = actionTarget(t.target);
      if (!target) { continue; }
      touches[t.identifier] = { target: target, x: t.clientX, y: t.clientY };
      target.classList.add('pressed');
    }
  });
  listen('touchmove', function (e) { e.preventDefault(); });
  listen('touchend', function (e) {
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i], start = release(t.identifier);
      if (!start || !document.body.contains(start.target)) { continue; }
      var near = Math.abs(t.clientX - start.x) < 50 && Math.abs(t.clientY - start.y) < 50;
      if (near || actionTarget(document.elementFromPoint(t.clientX, t.clientY)) === start.target) {
        tap(start.target);
      }
    }
  });
  listen('touchcancel', function (e) {
    for (var i = 0; i < e.changedTouches.length; i++) { release(e.changedTouches[i].identifier); }
  });
  listen('gesturestart', function (e) { e.preventDefault(); });
  listen('contextmenu', function (e) { e.preventDefault(); });
  // For a mouse. Touches never get this far.
  listen('click', function (e) { var t = actionTarget(e.target); if (t) { tap(t); } });

  /* ---- Start ---- */

  function fit() {
    var w = root.innerWidth, h = root.innerHeight;
    document.documentElement.style.fontSize = Math.min(w / 102.4, h / 74.8) + 'px';
  }
  root.addEventListener('resize', fit);
  root.addEventListener('orientationchange', function () { setTimeout(fit, 300); });
  // Timers can be lost while the iPad sleeps, so start them again on waking.
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { fit(); schedule(); } });

  fit();
  game = load();
  if (game) { update(); } else { startGame(); }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* still playable online */ });
  }
})(this);
