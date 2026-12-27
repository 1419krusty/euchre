/*
 * Animations for the end of a hand. Everything moves with CSS transforms and
 * fades, plays once for a few seconds, and never blocks the button.
 */
(function (root) {
  'use strict';
  var COLORS = ['#ffd54a', '#ff6b6b', '#5ec8ff', '#ffffff', '#b98cff', '#ff9f43'];

  var DROP = '<svg viewBox="0 0 20 30"><path d="M10 0C6 9 1 14 1 20a9 9 0 0 0 18 0c0-6-5-11-9-20z" fill="#8fd3ff"/></svg>';
  var STAR = '<svg viewBox="0 0 100 100"><path d="M50 3l14 31 34 4-25 23 7 34-30-17-30 17 7-34L2 38l34-4z" fill="#ffd54a"/></svg>';
  var CLOUD = '<svg viewBox="0 0 200 100"><g fill="#5d6b78"><circle cx="50" cy="62" r="32"/><circle cx="92" cy="42" r="38"/>' +
    '<circle cx="140" cy="54" r="34"/><circle cx="168" cy="70" r="24"/><rect x="40" y="62" width="130" height="32" rx="16"/></g></svg>';
  var PUFF = '<svg viewBox="0 0 100 60"><g fill="#fff"><circle cx="28" cy="36" r="20"/><circle cx="52" cy="26" r="22"/><circle cx="74" cy="38" r="18"/></g></svg>';
  var TROPHY = '<svg viewBox="0 0 100 100"><g fill="none" stroke="#e0a800" stroke-width="7"><path d="M27 20H9c0 20 8 30 22 32M73 20h18c0 20-8 30-22 32"/></g>' +
    '<path d="M24 8h52v24c0 20-10 32-26 32S24 52 24 32z" fill="#ffd54a"/><path d="M33 14h9v24c0 7 2 12 5 17-9-3-14-12-14-23z" fill="#fff" opacity=".55"/>' +
    '<path d="M44 62h12v14H44z" fill="#e0a800"/><path d="M30 76h40v8H30z" fill="#ffd54a"/><path d="M23 84h54v10H23z" fill="#8a5a2b"/></svg>';

  function balloon(color) {
    return '<svg viewBox="0 0 60 120"><path d="M30 72c-6 14 6 26 0 46" fill="none" stroke="#fff" stroke-width="1.600" opacity=".8"/>' +
      '<path d="M30 2C13 2 4 15 4 31c0 19 15 33 26 37 11-4 26-18 26-37C56 15 47 2 30 2z" fill="' + color + '"/><path d="M30 66l-5 8h10z" fill="' + color + '"/>' +
      '<ellipse cx="20" cy="22" rx="5" ry="9" fill="#fff" opacity=".5" transform="rotate(24 20 22)"/></svg>';
  }

  function between(a, b) { return a + Math.random() * (b - a); }
  function times(n, fn) { var html = ''; for (var i = 0; i < n; i++) { html += fn(i); } return html; }

  // One moving piece. Position and timing vary, so they are set inline.
  function piece(cls, left, top, delay, seconds, inside, extra) {
    return '<div class="' + cls + '" style="left:' + left.toFixed(1) + '%;top:' + top.toFixed(1) + '%;' +
      'animation-delay:' + delay.toFixed(2) + 's;animation-duration:' + seconds.toFixed(2) + 's;' + (extra || '') + '">' +
      (inside || '') + '</div>';
  }

  function confetti(n) {
    return times(n, function (i) {
      return piece('confetti', between(0, 98), -6, between(0, 2.2), between(2.4, 3.8),
        '<i style="background:' + COLORS[i % COLORS.length] + ';animation-duration:' + between(0.5, 1.2).toFixed(2) + 's"></i>');
    });
  }

  function firework(left, top, delay, color) {
    var sparks = times(14, function (i) {
      return '<div class="arm" style="transform:rotate(' + (i * 360 / 14).toFixed(1) + 'deg)">' +
        '<i style="background:' + color + ';animation-delay:' + delay + 's"></i></div>';
    });
    return '<div class="firework" style="left:' + left + '%;top:' + top + '%">' + sparks + '</div>';
  }

  var RAYS = '<svg viewBox="-50 -50 100 100">' + times(12, function (i) {
    return '<path d="M0 0L-6.500 -50L6.500 -50z" fill="#ffd54a" transform="rotate(' + (i * 30) + ')"/>';
  }) + '</svg>';

  // Which celebration, if any, a finished hand deserves. Only for our side.
  function moodOf(g) {
    var r = g.result, weCalled = g.maker % 2 === 0;
    if (r.kind === 'euchre') { return r.team === 0 ? 'euchre' : 'euchred'; }
    if (!weCalled) { return ''; }
    // Going alone is only worth a party with all five tricks.
    if (g.alone) { return r.kind === 'all' ? 'alone' : ''; }
    return r.kind === 'all' ? 'sweep' : g.tricks[0] === 3 ? 'barely' : '';
  }

  var TITLES = { euchre: 'Euchre!', euchred: 'Oh no!', alone: 'Amazing!', sweep: 'All Five!', barely: 'Whew!' };

  function effects(mood) {
    var html = '';
    if (mood === 'euchre') {
      html = firework(16, 28, 0.2, '#ffd54a') + firework(84, 24, 0.7, '#5ec8ff') + firework(28, 60, 1.3, '#ff6b6b') +
        firework(76, 62, 1.8, '#b98cff') + firework(12, 38, 2.6, '#ffffff') + firework(88, 44, 3, '#ff9f43') + confetti(44);
    } else if (mood === 'euchred') {
      html = '<div class="gloom"></div>' + times(60, function () {
        return piece('rain', between(0, 99), -8, between(0.6, 4.6), between(0.9, 1.4), DROP);
      });
    } else if (mood === 'alone') {
      html = '<div class="rays">' + RAYS + '</div>' + times(18, function (i) {
        return piece('star', between(2, 94), between(4, 88), i * 0.18, 1.6, STAR);
      }) + confetti(24);
    } else if (mood === 'sweep') {
      // Balloons keep to the sides so the words stay easy to read.
      html = times(14, function (i) {
        return piece('balloon', (i % 2 ? 73 : 0) + (i >> 1) * 2.7 + between(0, 1.5), 102, between(0, 2.4), between(3.6, 5), balloon(COLORS[i % COLORS.length]));
      }) + confetti(20);
    } else if (mood === 'barely') {
      html = piece('puff', 58, 20, 1.5, 2, PUFF) + piece('puff', 61, 25, 2.4, 2, PUFF);
    }
    return html ? '<div class="effects">' + html + '</div>' : '';
  }

  function scene(mood, partnerFace) {
    if (!mood) { return ''; }
    var inside = mood === 'alone' ? '<div class="trophy">' + TROPHY + '</div>' : partnerFace;
    if (mood === 'euchred') { inside += '<div class="cloud">' + CLOUD + '</div>'; }
    // One star for each trick, popping up in turn around the partner.
    if (mood === 'sweep') { inside += times(5, function (i) { return '<div class="trick t' + i + '">' + STAR + '</div>'; }); }
    if (mood === 'barely') { inside += '<div class="sweat">' + DROP + '</div><div class="sweat two">' + DROP + '</div>'; }
    return '<div class="scene ' + mood + '">' + inside + '</div>';
  }

  root.EuchreParty = { moodOf: moodOf, title: function (m) { return TITLES[m]; }, effects: effects, scene: scene };
})(this);
