/*
 * Euchre rules. No screen code and no computer-player logic in here.
 *
 * Written in plain ES5 because it has to run on iOS 12.
 *
 * Seats go clockwise: 0 = You, 1 = left, 2 = your partner, 3 = right.
 * People: 0 = You, 1 = Pat, 2 = Bill, 3 = Rhonda, 4 = Perry, 5 = Clare, 6 = Chris.
 * game.players says who sits in each seat. Three of the six are drawn at random
 * for every game, which decides both who plays and the teams.
 * Teams: 0 = Us (seats 0 and 2), 1 = Them (seats 1 and 3).
 * A card is a two-letter string, rank then suit: '9H', 'TS', 'JC', 'AD'.
 * The whole game is one plain object, so it can be saved as JSON.
 *
 * Phases: bid1 -> bid2 -> discard -> play <-> trickEnd -> handEnd / gameEnd
 */
(function (root) {
  'use strict';

  var SUITS = ['S', 'H', 'C', 'D'];
  var RANKS = ['9', 'T', 'J', 'Q', 'K', 'A'];
  var SAME_COLOR = { S: 'C', C: 'S', H: 'D', D: 'H' };
  var WIN_SCORE = 10;

  function rankOf(card) { return card.charAt(0); }
  function printedSuit(card) { return card.charAt(1); }
  function team(seat) { return seat % 2; }
  function partnerOf(seat) { return (seat + 2) % 4; }
  function leftOf(seat) { return (seat + 1) % 4; }

  function isRight(card, trump) { return card === 'J' + trump; }
  function isLeft(card, trump) { return !!trump && card === 'J' + SAME_COLOR[trump]; }

  // The suit a card counts as. The left bower belongs to trump.
  function suitOf(card, trump) {
    return isLeft(card, trump) ? trump : printedSuit(card);
  }

  // Strength of a card within its own suit. Higher wins.
  function power(card, trump) {
    if (trump && isRight(card, trump)) { return 101; }
    if (isLeft(card, trump)) { return 100; }
    return RANKS.indexOf(rankOf(card));
  }

  function beats(a, b, trump) {
    var sa = suitOf(a, trump), sb = suitOf(b, trump);
    if (sa === sb) { return power(a, trump) > power(b, trump); }
    return sa === trump;
  }

  // Index into the trick of the play that is currently winning.
  function winningIndex(trick, trump) {
    var best = 0;
    for (var i = 1; i < trick.length; i++) {
      if (beats(trick[i].card, trick[best].card, trump)) { best = i; }
    }
    return best;
  }

  function fullDeck() {
    var deck = [];
    SUITS.forEach(function (s) {
      RANKS.forEach(function (r) { deck.push(r + s); });
    });
    return deck;
  }

  function shuffled(rng) {
    var deck = fullDeck();
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    return deck;
  }

  // You always sit in seat 0. Three others are drawn for the rest.
  function drawSeats(rng) {
    var others = [1, 2, 3, 4, 5, 6], seats = [0];
    while (seats.length < 4) { seats.push(others.splice(Math.floor(rng() * others.length), 1)[0]); }
    return seats;
  }

  function newGame(rng) {
    var g = { score: [0, 0], dealer: Math.floor(rng() * 4), players: drawSeats(rng) };
    deal(g, shuffled(rng));
    return g;
  }

  // How the cards go round the table: twos and threes, swapped the second time
  // round so that everyone ends up with five.
  function packets(dealer) {
    return [2, 3, 2, 3, 3, 2, 3, 2].map(function (count, i) { return { seat: (dealer + 1 + i) % 4, count: count }; });
  }

  function deal(g, deck) {
    g.hands = [[], [], [], []];
    for (var i = 0; i < 20; i++) { g.hands[i % 4].push(deck[i]); }
    g.upcard = deck[20];
    g.phase = 'bid1';
    g.turn = leftOf(g.dealer);
    g.trump = null;
    g.maker = null;
    g.alone = false;
    g.sitting = null;                      // seat sitting out a loner
    g.said = [null, null, null, null];     // each seat's latest bid
    g.trick = [];
    g.trickWinner = null;
    g.played = [];                         // finished tricks, for memory
    g.tricks = [0, 0];
    g.result = null;
  }

  function need(ok, why) { if (!ok) { throw new Error('Illegal move: ' + why); } }

  function mustCall(g) { return g.phase === 'bid2' && g.turn === g.dealer; }

  function pass(g) {
    need(g.phase === 'bid1' || g.phase === 'bid2', 'not bidding');
    need(!mustCall(g), 'the dealer is stuck');
    g.said[g.turn] = 'pass';
    if (g.turn === g.dealer) {
      g.phase = 'bid2';
      g.said = [null, null, null, null];
    }
    g.turn = leftOf(g.turn);
  }

  function callableSuits(g) {
    if (g.phase === 'bid1') { return [printedSuit(g.upcard)]; }
    if (g.phase === 'bid2') {
      return SUITS.filter(function (s) { return s !== printedSuit(g.upcard); });
    }
    return [];
  }

  function call(g, suit, alone) {
    need(callableSuits(g).indexOf(suit) >= 0, 'cannot call ' + suit);
    var orderedUp = g.phase === 'bid1';
    g.trump = suit;
    g.maker = g.turn;
    g.alone = !!alone;
    g.sitting = alone ? partnerOf(g.turn) : null;
    g.said[g.turn] = 'call';
    if (orderedUp) {
      g.hands[g.dealer].push(g.upcard);
      // A dealer who is sitting out takes the card but has no need to discard.
      if (g.sitting !== g.dealer) {
        g.phase = 'discard';
        g.turn = g.dealer;
        return;
      }
    }
    startPlay(g);
  }

  function removeCard(g, seat, card) {
    var i = g.hands[seat].indexOf(card);
    need(i >= 0, card + ' is not in that hand');
    g.hands[seat].splice(i, 1);
  }

  function discard(g, card) {
    need(g.phase === 'discard', 'not discarding');
    removeCard(g, g.dealer, card);
    startPlay(g);
  }

  function nextActive(g, seat) {
    var n = leftOf(seat);
    return n === g.sitting ? leftOf(n) : n;
  }

  function startPlay(g) {
    g.phase = 'play';
    g.turn = nextActive(g, g.dealer);
  }

  function legalCards(g, seat) {
    var hand = g.hands[seat];
    if (!g.trick.length) { return hand.slice(); }
    var led = suitOf(g.trick[0].card, g.trump);
    var follow = hand.filter(function (c) { return suitOf(c, g.trump) === led; });
    return follow.length ? follow : hand.slice();
  }

  function play(g, card) {
    need(g.phase === 'play', 'not playing');
    need(legalCards(g, g.turn).indexOf(card) >= 0, 'cannot play ' + card);
    removeCard(g, g.turn, card);
    g.trick.push({ seat: g.turn, card: card });
    if (g.trick.length === (g.alone ? 3 : 4)) {
      g.trickWinner = g.trick[winningIndex(g.trick, g.trump)].seat;
      g.tricks[team(g.trickWinner)]++;
      g.phase = 'trickEnd';
    } else {
      g.turn = nextActive(g, g.turn);
    }
  }

  // Clears a finished trick off the table.
  function collect(g) {
    need(g.phase === 'trickEnd', 'the trick is not over');
    g.played.push(g.trick);
    g.trick = [];
    g.turn = g.trickWinner;
    g.trickWinner = null;
    if (g.played.length < 5) { g.phase = 'play'; return; }

    g.result = scoreHand(g.maker, g.alone, g.tricks);
    g.score[g.result.team] += g.result.points;
    g.phase = g.score[g.result.team] >= WIN_SCORE ? 'gameEnd' : 'handEnd';
  }

  function scoreHand(maker, alone, tricks) {
    var makers = team(maker), took = tricks[makers];
    if (took < 3) { return { team: 1 - makers, points: 2, kind: 'euchre' }; }
    if (took < 5) { return { team: makers, points: 1, kind: 'made' }; }
    return { team: makers, points: alone ? 4 : 2, kind: 'all' };
  }

  function nextHand(g, rng) {
    need(g.phase === 'handEnd', 'the hand is not over');
    g.dealer = leftOf(g.dealer);
    deal(g, shuffled(rng));
  }

  // Everything a player at this seat is allowed to know.
  function viewFor(g, seat) {
    return JSON.parse(JSON.stringify({
      seat: seat, who: g.players[seat], hand: g.hands[seat], legal: g.phase === 'play' ? legalCards(g, seat) : [],
      phase: g.phase, dealer: g.dealer, upcard: g.upcard, mustCall: mustCall(g),
      callable: callableSuits(g), trump: g.trump, maker: g.maker, alone: g.alone,
      sitting: g.sitting, trick: g.trick, played: g.played, tricks: g.tricks, score: g.score
    }));
  }

  root.Euchre = {
    SUITS: SUITS, RANKS: RANKS, SAME_COLOR: SAME_COLOR, WIN_SCORE: WIN_SCORE,
    rankOf: rankOf, printedSuit: printedSuit, suitOf: suitOf, power: power, beats: beats,
    team: team, partnerOf: partnerOf, leftOf: leftOf, isRight: isRight, isLeft: isLeft,
    winningIndex: winningIndex, fullDeck: fullDeck, newGame: newGame, packets: packets, deal: deal,
    pass: pass, call: call, discard: discard, play: play, collect: collect, nextHand: nextHand,
    legalCards: legalCards, callableSuits: callableSuits, mustCall: mustCall,
    scoreHand: scoreHand, viewFor: viewFor
  };
})(this);
