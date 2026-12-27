/*
 * The computer players. Each decision is made from Euchre.viewFor(), which
 * holds only what someone in that seat could see, so they cannot cheat.
 */
(function (root) {
  'use strict';
  var E = root.Euchre;

  /*
   * How each person plays, in the order used by game.players.
   *   round1, round2, alone: how good a hand must look, in rough "tricks", before
   *     calling trump or going alone. Playing settings against each other over
   *     thousands of games put the best values near 2.2, 1.9 and 3.5.
   *   mistakes: how often a card is played without thinking.
   *   fades: extra mistakes for each point the leading team has beyond two, so
   *     this player starts out sharp and gets worse as the game goes on.
   */
  var STYLES = [
    { round1: 2.2, round2: 1.9, alone: 3.5, mistakes: 0 },     // stands in for You in tests
    { round1: 2.1, round2: 1.8, alone: 3.4, mistakes: 0 },     // Pat: balanced, calculated risks
    { round1: 2.45, round2: 2.1, alone: 3.8, mistakes: 0.08 },  // Bill: a bit timid, sometimes slips
    { round1: 2.8, round2: 2.6, alone: 3.9, mistakes: 0.015 }, // Rhonda: calls when sure, rarely slips
    { round1: 1.75, round2: 1.5, alone: 3.1, mistakes: 0 },    // Perry: aggressive caller, plays well
    { round1: 2.1, round2: 1.8, alone: 3.4, mistakes: 0, fades: 0.02 },  // Clare: balanced, tires
    { round1: 2.1, round2: 1.8, alone: 3.4, mistakes: 0 }      // Chris: balanced, calculated risks
  ];

  // Calls on a hand that looks worse than this fail about one time in four, and
  // others about one in ten. The caller is counting on a partner to help.
  var RISKY = 2.4;

  var TRUMP_VALUE = { A: 0.75, K: 0.6, Q: 0.55, T: 0.45, '9': 0.4 };

  function suitGroups(hand, trump) {
    var groups = { S: [], H: [], C: [], D: [] };
    hand.forEach(function (c) { groups[E.suitOf(c, trump)].push(c); });
    return groups;
  }

  function trumpValue(card, trump) {
    if (E.isRight(card, trump)) { return 1; }
    if (E.isLeft(card, trump)) { return 0.85; }
    return TRUMP_VALUE[E.rankOf(card)];
  }

  // Roughly how many tricks this hand should take with this trump.
  function strength(hand, trump) {
    var groups = suitGroups(hand, trump), total = 0, voids = 0;
    groups[trump].forEach(function (c) { total += trumpValue(c, trump); });
    E.SUITS.forEach(function (s) {
      if (s === trump) { return; }
      var cards = groups[s];
      if (!cards.length) { voids++; return; }
      cards.forEach(function (c) {
        if (E.rankOf(c) === 'A') { total += cards.length > 2 ? 0.35 : 0.6; }
        if (E.rankOf(c) === 'K' && cards.length === 2) { total += 0.15; }
      });
    });
    var trumps = groups[trump].length;
    if (trumps >= 2) { total += Math.min(voids, trumps - 1) * 0.2; }
    if (trumps >= 4) { total += 0.3; }
    return total;
  }

  // Throw away the card whose loss leaves the strongest hand.
  function chooseDiscard(hand, trump) {
    var best = null, bestScore = -1e9;
    hand.forEach(function (c) {
      var rest = hand.filter(function (x) { return x !== c; });
      var score = strength(rest, trump) - E.power(c, trump) * 0.01;
      if (E.suitOf(c, trump) === trump) { score -= 5; }
      if (score > bestScore) { bestScore = score; best = c; }
    });
    return best;
  }

  function without(hand, card) { return hand.filter(function (c) { return c !== card; }); }

  // Returns { pass: true } or { suit, alone, risky }.
  function bid(v) {
    var style = STYLES[v.who];
    var first = v.phase === 'bid1';
    var best = null, bestScore = -1e9;
    v.callable.forEach(function (s) {
      var score;
      if (first && v.dealer === v.seat) {
        var six = v.hand.concat([v.upcard]);
        score = strength(without(six, chooseDiscard(six, s)), s);
      } else {
        score = strength(v.hand, s);
      }
      if (score > bestScore) { bestScore = score; best = s; }
    });

    // The turned-up card helps whoever is dealing.
    var helped = 0;
    if (first && v.dealer !== v.seat) {
      helped = trumpValue(v.upcard, best) * (v.dealer === E.partnerOf(v.seat) ? 0.5 : -0.5);
    }
    var hasTrump = v.hand.some(function (c) { return E.suitOf(c, best) === best; });
    var wants = hasTrump && bestScore + helped >= (first ? style.round1 : style.round2);
    if (!wants && !v.mustCall) { return { pass: true }; }

    var alone = bestScore + Math.min(helped, 0) >= style.alone;
    return { suit: best, alone: alone, risky: !alone && bestScore + helped < RISKY };
  }

  /* ---- Card play ---- */

  // Cards this player has not seen: possibly in another hand.
  function unseen(v) {
    var seen = {};
    v.hand.forEach(function (c) { seen[c] = true; });
    v.played.concat([v.trick]).forEach(function (t) {
      t.forEach(function (p) { seen[p.card] = true; });
    });
    // A card turned down in round one is out of play.
    if (E.printedSuit(v.upcard) !== v.trump) { seen[v.upcard] = true; }
    return E.fullDeck().filter(function (c) { return !seen[c]; });
  }

  // Is this the highest card left in its suit?
  function isBoss(card, v, out) {
    var s = E.suitOf(card, v.trump);
    return !out.some(function (c) {
      return E.suitOf(c, v.trump) === s && E.power(c, v.trump) > E.power(card, v.trump);
    });
  }

  function byPower(trump) {
    return function (a, b) { return E.power(a, trump) - E.power(b, trump); };
  }

  // The least useful card: a low one, preferably the last of its suit.
  function throwaway(cards, v) {
    var groups = suitGroups(v.hand, v.trump), best = null, bestCost = 1e9;
    cards.forEach(function (c) {
      var s = E.suitOf(c, v.trump);
      var cost = E.power(c, v.trump);
      if (s === v.trump) { cost += 50; }
      else if (E.rankOf(c) === 'A') { cost += 10; }
      else if (groups[s].length === 1 && groups[v.trump].length) { cost -= 1.5; }
      if (cost < bestCost) { bestCost = cost; best = c; }
    });
    return best;
  }

  function lead(v) {
    var out = unseen(v), groups = suitGroups(v.hand, v.trump);
    var trumps = groups[v.trump].slice().sort(byPower(v.trump));
    var topTrump = trumps[trumps.length - 1];
    var trumpOut = out.filter(function (c) { return E.suitOf(c, v.trump) === v.trump; }).length;
    var side = v.hand.filter(function (c) { return E.suitOf(c, v.trump) !== v.trump; });
    var bosses = side.filter(function (c) { return isBoss(c, v, out); });
    var weCalled = E.team(v.seat) === E.team(v.maker);

    // The calling side pulls trump while it is in control.
    if (weCalled && topTrump && trumpOut) {
      if (isBoss(topTrump, v, out)) { return topTrump; }
      if (v.seat === v.maker && trumps.length >= 3) { return topTrump; }
      if (v.seat !== v.maker && !v.played.length) { return topTrump; }
    }
    if (bosses.length) {
      // The shorter the suit, the less likely someone else is out of it.
      bosses.sort(function (a, b) {
        return groups[E.suitOf(a, v.trump)].length - groups[E.suitOf(b, v.trump)].length;
      });
      return bosses[0];
    }
    if (topTrump && !side.length) {
      return isBoss(topTrump, v, out) ? topTrump : trumps[0];
    }
    return throwaway(side, v);
  }

  function follow(v) {
    var legal = v.legal, trick = v.trick, out = unseen(v);
    var winning = trick[E.winningIndex(trick, v.trump)];
    var last = trick.length === (v.alone ? 2 : 3);
    var winners = legal.filter(function (c) { return E.beats(c, winning.card, v.trump); });
    winners.sort(byPower(v.trump));
    if (!winners.length) { return throwaway(legal, v); }

    var led = E.suitOf(trick[0].card, v.trump);
    var partnerWinning = winning.seat === E.partnerOf(v.seat);
    if (partnerWinning) {
      var safe = last || isBoss(winning.card, v, out);
      if (safe || E.suitOf(winners[0], v.trump) !== led) { return throwaway(legal, v); }
    }
    if (last) { return winners[0]; }

    var top = winners[winners.length - 1];
    if (E.suitOf(top, v.trump) !== led) { return winners[0]; }  // trumping in
    if (isBoss(top, v, out)) { return top; }
    // Third to play: make the last player work for it.
    if (trick.length === 2 && !partnerWinning) { return top; }
    return throwaway(legal, v);
  }

  function bestPlay(v) {
    if (v.legal.length === 1) { return v.legal[0]; }
    return v.trick.length ? follow(v) : lead(v);
  }

  function mistakeRate(v) {
    var style = STYLES[v.who], leader = Math.max(v.score[0], v.score[1]);
    return style.mistakes + (style.fades || 0) * Math.max(0, leader - 2);
  }

  // The best play, except when this player slips and picks some other legal card.
  function choosePlay(v, rng) {
    var best = bestPlay(v);
    if (v.legal.length > 1 && rng() < mistakeRate(v)) {
      var others = without(v.legal, best);
      return others[Math.floor(rng() * others.length)];
    }
    return best;
  }

  // Makes one move for whoever's turn it is.
  function act(g, rng) {
    var v = E.viewFor(g, g.turn);
    if (g.phase === 'bid1' || g.phase === 'bid2') {
      var b = bid(v);
      if (b.pass) { E.pass(g); return; }
      E.call(g, b.suit, b.alone);
      g.risky = b.risky;                   // only changes what the caller says
    } else if (g.phase === 'discard') {
      E.discard(g, chooseDiscard(v.hand, g.trump));
    } else if (g.phase === 'play') {
      E.play(g, choosePlay(v, rng));
    }
  }

  root.EuchreAI = {
    act: act, bid: bid, chooseDiscard: chooseDiscard, bestPlay: bestPlay, choosePlay: choosePlay,
    strength: strength, STYLES: STYLES
  };
})(this);
