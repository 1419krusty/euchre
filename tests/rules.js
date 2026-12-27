/* Run from the project folder: tests/run.sh */
var E = this.Euchre, passed = 0, failed = 0;
function eq(got, want, what) {
  if (JSON.stringify(got) === JSON.stringify(want)) { passed++; return; }
  failed++; print('FAIL ' + what + '\n  got  ' + JSON.stringify(got) + '\n  want ' + JSON.stringify(want));
}
function throws(fn, what) {
  try { fn(); } catch (e) { eq(/^Illegal move/.test(e.message), true, what); return; }
  failed++; print('FAIL should be refused: ' + what);
}
// hands: four 5-card arrays, by seat.
function setup(dealer, hands, upcard) {
  var g = { score: [0, 0], dealer: dealer, players: [0, 1, 2, 3] }, deck = [];
  for (var i = 0; i < 20; i++) { deck.push(hands[i % 4][Math.floor(i / 4)]); }
  deck.push(upcard);
  E.deal(g, deck);
  return g;
}
var H = [
  ['JH', 'JD', 'AH', 'KH', 'QH'],
  ['9S', 'TS', 'JS', 'QS', 'KS'],
  ['9C', 'TC', 'JC', 'QC', 'KC'],
  ['9D', 'TD', 'QD', 'KD', 'AD']
];

// Bowers
eq(E.suitOf('JD', 'H'), 'H', 'left bower is trump');
eq(E.suitOf('JD', 'S'), 'D', 'jack is ordinary otherwise');
eq(E.suitOf('JS', 'C'), 'C', 'left bower, black');
eq(E.beats('JH', 'JD', 'H'), true, 'right beats left');
eq(E.beats('JD', 'AH', 'H'), true, 'left beats ace of trump');
eq(E.beats('9H', 'AS', 'H'), true, 'low trump beats an ace');
eq(E.beats('AS', 'KD', 'H'), false, 'off-suit ace does not beat the led suit');
eq(E.beats('JC', 'QC', 'H'), false, 'ordinary jack is below the queen');
eq(E.winningIndex([{ card: 'KD' }, { card: 'AD' }, { card: '9H' }, { card: 'JD' }], 'H'), 3, 'left wins trick');

// Following suit
var g = setup(3, H, '9H');
g.trump = 'H'; g.phase = 'play'; g.turn = 0;
g.trick = [{ seat: 3, card: '9D' }];
eq(E.legalCards(g, 0), H[0], 'left bower does not follow diamonds');
g.trick = [{ seat: 3, card: 'AH' }]; g.hands[0] = ['JD', 'AS', '9C'];
eq(E.legalCards(g, 0), ['JD'], 'left bower must follow trump');
g.trick = [{ seat: 3, card: 'JD' }]; g.hands[0] = ['9H', 'AD', '9C'];
eq(E.legalCards(g, 0), ['9H'], 'left bower led asks for trump');
throws(function () { E.play(g, 'AD'); }, 'failing to follow suit');
throws(function () { E.play(g, 'KS'); }, 'card not held');

// Bidding and sticking the dealer
g = setup(0, H, '9H');
eq(g.turn, 1, 'left of dealer bids first');
throws(function () { E.call(g, 'S'); }, 'other suit in round one');
E.pass(g); E.pass(g); E.pass(g);
eq([g.phase, g.turn, E.mustCall(g)], ['bid1', 0, false], 'dealer may pass in round one');
E.pass(g);
eq([g.phase, g.turn], ['bid2', 1], 'round two starts left of dealer');
throws(function () { E.call(g, 'H'); }, 'turned-down suit in round two');
E.pass(g); E.pass(g); E.pass(g);
eq(E.mustCall(g), true, 'dealer is stuck');
throws(function () { E.pass(g); }, 'stuck dealer passing');
eq(E.callableSuits(g), ['S', 'C', 'D'], 'three suits to choose from');
E.call(g, 'S');
eq([g.phase, g.turn, g.hands[0].length], ['play', 1, 5], 'no pickup in round two');

// Dealer pickup
g = setup(0, H, '9H');
E.pass(g); E.call(g, 'H');
eq([g.phase, g.turn, g.hands[0].length], ['discard', 0, 6], 'dealer picks up');
throws(function () { E.discard(g, 'AS'); }, 'discarding a card not held');
E.discard(g, '9H');
eq([g.phase, g.turn, g.hands[0].length], ['play', 1, 5], 'then play starts left of dealer');

// Going alone
g = setup(3, H, '9H');
E.call(g, 'H', true);
eq([g.sitting, g.phase, g.turn], [2, 'discard', 3], 'partner sits, dealer still picks up');
E.discard(g, '9H');
eq(g.turn, 0, 'loner leads when left of dealer');
E.play(g, 'JH'); eq(g.turn, 1, 'then left');
E.play(g, '9S'); eq(g.turn, 3, 'partner is skipped');
E.play(g, '9D');
eq([g.phase, g.trickWinner, g.tricks], ['trickEnd', 0, [1, 0]], 'three cards make a trick');
throws(function () { E.play(g, 'AH'); }, 'playing before the trick is cleared');
['JD', 'AH', 'KH', 'QH'].forEach(function (c, i) {
  E.collect(g); E.play(g, c); E.play(g, g.hands[1][0]); E.play(g, g.hands[3][0]);
});
E.collect(g);
eq([g.score, g.phase], [[4, 0], 'handEnd'], 'loner sweep is 4');
eq(g.hands[2].length, 5, 'partner never played');

g = setup(1, H, '9H');          // seat 2 leads normally; seat 0 goes alone
E.pass(g); E.pass(g); E.call(g, 'H', true); E.discard(g, '9H');
eq(g.turn, 3, 'opening lead skips the partner sitting out');

g = setup(2, H, '9H');          // dealer's partner orders up alone
E.pass(g); E.call(g, 'H', true);
eq([g.phase, g.sitting, g.turn, g.hands[2].length], ['play', 2, 3, 6], 'sitting dealer takes the card, no discard');

// Scoring
eq(E.scoreHand(0, false, [3, 2]), { team: 0, points: 1, kind: 'made' }, '3 tricks');
eq(E.scoreHand(0, false, [4, 1]), { team: 0, points: 1, kind: 'made' }, '4 tricks');
eq(E.scoreHand(2, false, [5, 0]), { team: 0, points: 2, kind: 'all' }, '5 tricks');
eq(E.scoreHand(1, true, [0, 5]), { team: 1, points: 4, kind: 'all' }, '5 alone');
eq(E.scoreHand(1, true, [1, 4]), { team: 1, points: 1, kind: 'made' }, '4 alone');
eq(E.scoreHand(0, false, [2, 3]), { team: 1, points: 2, kind: 'euchre' }, 'euchred');
eq(E.scoreHand(3, true, [3, 2]), { team: 0, points: 2, kind: 'euchre' }, 'euchred alone');

// Dealing in twos and threes
eq(E.packets(3).map(function (p) { return p.count; }), [2, 3, 2, 3, 3, 2, 3, 2], 'twos and threes');
[0, 1, 2, 3].forEach(function (dealer) {
  var got = [0, 0, 0, 0], order = E.packets(dealer);
  order.forEach(function (p) { got[p.seat] += p.count; });
  eq([got, order[0].seat, order[7].seat], [[5, 5, 5, 5], (dealer + 1) % 4, dealer], 'everyone gets five, dealer last');
});

// Which animation a hand earns
var mood = this.EuchreParty.moodOf;
function hand(maker, alone, tricks) { return mood({ maker: maker, alone: alone, tricks: tricks, result: E.scoreHand(maker, alone, tricks) }); }
eq(hand(1, false, [3, 2]), 'euchre', 'we euchre them');
eq(hand(3, true, [3, 2]), 'euchre', 'we euchre their loner');
eq(hand(0, false, [2, 3]), 'euchred', 'they euchre us');
eq(hand(2, true, [2, 3]), 'euchred', 'our loner is euchred');
eq([hand(0, true, [5, 0]), hand(2, true, [5, 0])], ['alone', 'alone'], 'we take all five alone');
eq([hand(0, true, [3, 2]), hand(2, true, [4, 1])], ['', ''], 'just making it alone stays plain');
eq([hand(0, false, [5, 0]), hand(2, false, [5, 0])], ['sweep', 'sweep'], 'we take all five together');
eq(hand(1, false, [5, 0]), 'euchre', 'all five against their call is still a euchre');
eq(hand(2, false, [3, 2]), 'barely', 'we just make it');
eq([hand(0, false, [4, 1]), hand(1, false, [2, 3]), hand(1, false, [0, 5]), hand(1, true, [0, 5])], ['', '', '', ''], 'ordinary hands stay plain');

// End of game, and rotating the deal
g = setup(3, H, '9H'); g.score = [9, 9]; g.maker = 0; g.trump = 'H'; g.tricks = [3, 2];
g.played = [1, 2, 3, 4]; g.phase = 'trickEnd'; g.trickWinner = 0;
E.collect(g);
eq([g.phase, g.score], ['gameEnd', [10, 9]], 'ten wins');
throws(function () { E.nextHand(g, Math.random); }, 'another hand after the game');
g.phase = 'handEnd'; E.nextHand(g, Math.random);
eq([g.dealer, g.phase, g.score], [0, 'bid1', [10, 9]], 'deal moves left, score kept');

// Teams
var partners = [0, 0, 0, 0, 0, 0, 0];
for (var k = 0; k < 6000; k++) {
  var ng = E.newGame(Math.random);
  var distinct = ng.players.filter(function (p, i) { return ng.players.indexOf(p) === i && p >= 0 && p <= 6; });
  if (ng.players[0] !== 0 || ng.players.length !== 4 || distinct.length !== 4) { failed++; print('FAIL bad seating ' + ng.players); }
  partners[ng.players[2]]++;
}
eq(partners.slice(1).every(function (n) { return n > 850 && n < 1150; }), true, 'each partner about a sixth of games: ' + partners);
g = E.newGame(Math.random); var seats = g.players.slice(); g.phase = 'handEnd'; E.nextHand(g, Math.random);
eq(g.players, seats, 'teams stay put between hands');

print('Rules: ' + passed + ' passed, ' + failed + ' failed');
if (failed) { quit(1); }
