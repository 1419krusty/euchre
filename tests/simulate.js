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
  seat: [0, 1, 2, 3].map(function () { return { calls: 0, euchred: 0, choices: 0, slips: 0 }; }),
  alone: 0, aloneAll: 0, aloneEuchre: 0, callerPts: 0, stuckEuchre: 0 };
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
        n.hands++; n[kind]++; if (r1) { n.r1++; } if (stuck) { n.stuck++; if (kind === 'euchre') { n.stuckEuchre++; } }
        if (g.alone) { n.alone++; if (kind === 'all') { n.aloneAll++; } if (kind === 'euchre') { n.aloneEuchre++; } }
        n.callerPts += g.result.team === m ? g.result.points : -g.result.points;
      }
    } else if (g.phase === 'handEnd') {
      E.nextHand(g, rng); stuck = false; r1 = false;
    } else {
      var was = g.phase, must = E.mustCall(g);
      var seat = g.turn, view = was === 'play' ? E.viewFor(g, seat) : null;
      AI.act(g, rng);
      if (view && view.legal.length > 1) {
        n.seat[g.players[seat]].choices++;
        if (g.trick[g.trick.length - 1].card !== AI.bestPlay(view)) { n.seat[g.players[seat]].slips++; }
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
['You (stand-in)', 'Pat', 'Bill', 'Rhonda'].forEach(function (name, i) {
  var p = n.seat[i];
  print('  ' + name + ': calls ' + pct(p.calls, n.hands) + ' of hands, euchred ' + pct(p.euchred, p.calls) +
    ' of those, slips on ' + pct(p.slips, p.choices) + ' of choices');
});
check(n.seat[1].slips === 0, 'Pat never slips');
check(n.seat[3].slips > 0 && n.seat[3].slips / n.seat[3].choices < 0.03, 'Rhonda rarely slips');
check(n.seat[2].slips / n.seat[2].choices > 0.05, 'Bill slips now and then');
check(n.seat[1].calls > n.seat[2].calls && n.seat[2].calls > n.seat[3].calls, 'Pat calls most, Rhonda least');
