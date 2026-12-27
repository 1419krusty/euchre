/* Computer-only games: every rule holds, every game finishes. */
var E = this.Euchre, AI = this.EuchreAI, GAMES = 5000;
function rngFrom(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function check(ok, what, g) { if (!ok) { print('FAIL ' + what + '\n' + JSON.stringify(g)); quit(1); } }
function pct(a, b) { return (100 * a / b).toFixed(1) + '%'; }

var rng = rngFrom(20260101), wins = [0, 0], n = { hands: 0, r1: 0, stuck: 0, made: 0, all: 0, euchre: 0,
  seat: [0, 1, 2, 3, 4, 5, 6].map(function () {
    return { hands: 0, calls: 0, euchred: 0, choices: 0, slips: 0, early: [0, 0], late: [0, 0] };
  }),
  alone: 0, aloneAll: 0, aloneEuchre: 0, callerPts: 0, stuckEuchre: 0, risky: [0, 0], safe: [0, 0] };
for (var i = 0; i < GAMES; i++) {
  var g = E.newGame(rng), steps = 0, stuck = false, r1 = false;
  while (g.phase !== 'gameEnd') {
    check(++steps < 5000, 'game never ends', g);
    // Saving and reloading at any moment must change nothing.
    g = JSON.parse(JSON.stringify(g));
    var before = g.score.slice();
    if (g.phase === 'trickEnd') {
      var cards = g.hands.reduce(function (a, h) { return a.concat(h); }, []);
      g.played.concat([g.trick]).forEach(function (t) { t.forEach(function (p) { cards.push(p.card); }); });
      cards.sort();
      check(cards.every(function (c, k) { return c !== cards[k - 1]; }), 'duplicate card', g);
      E.collect(g);
      if (g.result) {
        var m = E.team(g.maker), kind = g.result.kind;
        check(g.tricks[0] + g.tricks[1] === 5, 'five tricks', g);
        check(g.score[0] + g.score[1] - before[0] - before[1] === g.result.points, 'score adds up', g);
        n.seat[g.players[g.maker]].calls++; if (kind === 'euchre') { n.seat[g.players[g.maker]].euchred++; }
        g.players.forEach(function (p) { n.seat[p].hands++; });
        n.hands++; n[kind]++; if (r1) { n.r1++; } if (stuck) { n.stuck++; if (kind === 'euchre') { n.stuckEuchre++; } }
        if (g.alone) { n.alone++; if (kind === 'all') { n.aloneAll++; } if (kind === 'euchre') { n.aloneEuchre++; } }
        check(!(g.risky && g.alone), 'nobody alone counts on a partner', g);
        if (!g.alone) { var sort = g.risky ? n.risky : n.safe; sort[1]++; if (kind === 'euchre') { sort[0]++; } }
        n.callerPts += g.result.team === m ? g.result.points : -g.result.points;
      }
    } else if (g.phase === 'handEnd') {
      E.nextHand(g, rng); stuck = false; r1 = false;
    } else {
      var was = g.phase, must = E.mustCall(g);
      var seat = g.turn, view = was === 'play' ? E.viewFor(g, seat) : null;
      AI.act(g, rng);
      if (view && view.legal.length > 1) {
        var who = n.seat[g.players[seat]], top = Math.max(g.score[0], g.score[1]);
        var part = top <= 2 ? who.early : top >= 7 ? who.late : [0, 0];
        who.choices++; part[1]++;
        if (g.trick[g.trick.length - 1].card !== AI.bestPlay(view)) { who.slips++; part[0]++; }
      }
      if (g.trump && (was === 'bid1' || was === 'bid2')) { stuck = must; r1 = was === 'bid1'; }
    }
  }
  check(Math.max(g.score[0], g.score[1]) >= 10 && Math.min(g.score[0], g.score[1]) < 10, 'one winner', g);
  wins[g.score[0] >= 10 ? 0 : 1]++;
}
print('Simulated ' + GAMES + ' games, ' + n.hands + ' hands (' + (n.hands / GAMES).toFixed(1) + ' per game). Us ' + pct(wins[0], GAMES));
print('  called in round 1 ' + pct(n.r1, n.hands) + ', dealer stuck ' + pct(n.stuck, n.hands) + ' (euchred ' + pct(n.stuckEuchre, n.stuck) + ')');
print('  made ' + pct(n.made, n.hands) + ', all five ' + pct(n.all, n.hands) + ', euchred ' + pct(n.euchre, n.hands));
print('  alone ' + pct(n.alone, n.hands) + ' (all five ' + pct(n.aloneAll, n.alone) + ', euchred ' + pct(n.aloneEuchre, n.alone) + ')');
print('  average points to the caller ' + (n.callerPts / n.hands).toFixed(2));
print('  risky calls ' + pct(n.risky[1], n.hands) + ' (euchred ' + pct(n.risky[0], n.risky[1]) + '), other calls euchred ' + pct(n.safe[0], n.safe[1]));
['You (stand-in)', 'Pat', 'Bill', 'Rhonda', 'Perry', 'Clare', 'Chris'].forEach(function (name, i) {
  var p = n.seat[i];
  print('  ' + name + ': calls ' + pct(p.calls, p.hands) + ' of hands, euchred ' + pct(p.euchred, p.calls) +
    ' of those, slips on ' + pct(p.slips, p.choices) + ' of choices (early ' + pct(p.early[0], p.early[1]) + ', late ' + pct(p.late[0], p.late[1]) + ')');
});
check(n.risky[0] / n.risky[1] > 2 * n.safe[0] / n.safe[1], 'risky calls really are riskier');
check(n.seat[1].slips === 0, 'Pat never slips');
check(n.seat[3].slips > 0 && n.seat[3].slips / n.seat[3].choices < 0.03, 'Rhonda rarely slips');
check(n.seat[2].slips / n.seat[2].choices > 0.05, 'Bill slips now and then');
function rate(i) { return n.seat[i].calls / n.seat[i].hands; }
check(rate(4) > rate(1) && rate(4) > rate(5) && rate(4) > rate(6), 'Perry calls most');
check(Math.min(rate(1), rate(5), rate(6)) > rate(2) && rate(2) > rate(3), 'then the balanced players, Bill, and Rhonda');
check(n.seat[4].slips === 0 && n.seat[6].slips === 0, 'Perry and Chris never slip');
check(n.seat[5].early[0] === 0 && n.seat[5].late[0] / n.seat[5].late[1] > 0.08, 'Clare starts sharp and fades');
