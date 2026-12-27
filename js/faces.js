/* Cartoon faces for the computer players, in the order used by game.players. Drawn on a 100 x 100 square. */
(function (root) {
  'use strict';

  function face(background, body) {
    return '<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="' + background + '"/>' + body + '</svg>';
  }

  function eye(x, y, color) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="4.4" fill="#fff"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="3.3" fill="' + color + '"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="1.5" fill="#111"/>' +
      '<circle cx="' + (x + 1.2) + '" cy="' + (y - 1.3) + '" r=".9" fill="#fff"/>';
  }

  // Pat: elderly, short white hair, glasses.
  var pat = face('#bcd9ee',
    '<path d="M12 100c2-16 16-22 38-22s36 6 38 22z" fill="#8a6fb0"/>' +
    '<path d="M41 70h18v11c-5 6-13 6-18 0z" fill="#eec3a6"/>' +
    '<g fill="#e9e9ec"><circle cx="27" cy="38" r="12"/><circle cx="73" cy="38" r="12"/><circle cx="26" cy="50" r="8"/>' +
    '<circle cx="74" cy="50" r="8"/><circle cx="35" cy="24" r="13"/><circle cx="65" cy="24" r="13"/><circle cx="50" cy="19" r="14"/></g>' +
    '<ellipse cx="50" cy="50" rx="23" ry="27" fill="#f7d3b9"/>' +
    '<g fill="#f6f6f8"><circle cx="35" cy="28" r="8"/><circle cx="46" cy="24" r="9"/><circle cx="58" cy="25" r="9"/><circle cx="67" cy="31" r="7"/></g>' +
    '<circle cx="35" cy="60" r="5" fill="#f3a9a0" opacity=".6"/><circle cx="65" cy="60" r="5" fill="#f3a9a0" opacity=".6"/>' +
    eye(40, 49, '#5b7b93') + eye(60, 49, '#5b7b93') +
    '<g fill="none" stroke="#7a3b4e" stroke-width="2.2"><circle cx="40" cy="49" r="8.6"/><circle cx="60" cy="49" r="8.6"/>' +
    '<path d="M48.6 48c1-1.200 1.800-1.200 2.800 0M31.400 48l-4-2M68.600 48l4-2"/></g>' +
    '<g fill="none" stroke="#c98f72" stroke-width="1.500" stroke-linecap="round"><path d="M50 53c-2 4-2 6 1 6M36 65c-1 2-1 4 0 6M64 65c1 2 1 4 0 6M43 35c4-1 10-1 14 0"/></g>' +
    '{mouth}');

  // Bill: bald, short beard, dark-rimmed glasses.
  var bill = face('#f2cf8d',
    '<path d="M8 100c2-17 17-23 42-23s40 6 42 23z" fill="#2f5d8a"/>' +
    '<path d="M39 68h22v13c-6 6-16 6-22 0z" fill="#dba988"/>' +
    '<ellipse cx="25" cy="50" rx="4.500" ry="7" fill="#e8b897"/><ellipse cx="75" cy="50" rx="4.500" ry="7" fill="#e8b897"/>' +
    '<path d="M50 13c-17 0-25 13-25 32 0 21 11 35 25 35s25-14 25-35c0-19-8-32-25-32z" fill="#f3c9aa"/>' +
    '<ellipse cx="41" cy="23" rx="8" ry="4" fill="#fff" opacity=".45" transform="rotate(-20 41 23)"/>' +
    '<path d="M25 51c1 20 11 31 25 31s24-11 25-31c-3 6-6 9-10 9-5 0-9-2-15-2s-10 2-15 2c-4 0-7-3-10-9z" fill="#6a4d3b"/>' +
    '{mouth}' +
    '<path d="M50 48c-3 5-3 8 0 8s4-1 4-2" fill="none" stroke="#c78f6e" stroke-width="1.800" stroke-linecap="round"/>' +
    '<path d="M32 34.500c4-2 8-2 12 0M56 34.500c4-2 8-2 12 0" fill="none" stroke="#5a4032" stroke-width="2.600" stroke-linecap="round"/>' +
    eye(39, 47, '#6b4a2f') + eye(61, 47, '#6b4a2f') +
    '<g fill="#fff" fill-opacity=".14" stroke="#17191d" stroke-width="3.2" stroke-linejoin="round">' +
    '<path d="M29 40.500h18.500c.8 8-2 14-8.800 14s-10-5-9.700-14zM52.500 40.500H71c.3 9-3 14-9.700 14s-9.600-6-8.800-14z"/></g>' +
    '<path d="M47.500 43.500c1.500-1.500 3.500-1.500 5 0M29 43l-4-1M71 43l4-1" fill="none" stroke="#17191d" stroke-width="3"/>');

  // Rhonda: forties, longer brown hair, blue eyes.
  var rhonda = face('#f3c3c6',
    '<path d="M50 9C29 9 20 24 20 44c0 16-6 28-9 44 12 7 24 6 39 6s27 1 39-6c-3-16-9-28-9-44C80 24 71 9 50 9z" fill="#6b3f24"/>' +
    '<path d="M17 100c2-14 14-20 33-20s31 6 33 20z" fill="#1f7a74"/>' +
    '<path d="M42 68h16v12c-4 6-12 6-16 0z" fill="#ebbd9f"/>' +
    '<path d="M50 20c-15 0-21 11-21 27 0 17 10 29 21 29s21-12 21-29c0-16-6-27-21-27z" fill="#f8d2b8"/>' +
    '<path d="M54 14c-14 1-25 10-27 36 6-6 9-14 11-20 8 3 22 3 29-3 2 9 4 16 7 22 1-22-5-36-20-35z" fill="#7d4b2c"/>' +
    '<path d="M24 52c-1 14-5 22-6 33M76 52c1 14 5 22 6 33" fill="none" stroke="#8f5a37" stroke-width="2.500" stroke-linecap="round"/>' +
    '<circle cx="36" cy="58" r="4.500" fill="#f29a94" opacity=".55"/><circle cx="64" cy="58" r="4.500" fill="#f29a94" opacity=".55"/>' +
    eye(41, 48, '#2f86d6') + eye(59, 48, '#2f86d6') +
    '<g fill="none" stroke="#3b2417" stroke-linecap="round"><path d="M35.500 46.500c2-4 8-5 11-1M53.500 45.500c3-4 9-3 11 1" stroke-width="2"/>' +
    '<path d="M35.500 46.500l-2.500-2M64.500 46.500l2.500-2" stroke-width="1.600"/><path d="M35 39.500c3-2 7-2 10-.5M55 39c3-1.500 7-1.500 10 .5" stroke-width="1.800"/></g>' +
    '<path d="M50 51c-1.500 4-1.500 6 1 6" fill="none" stroke="#d29b7c" stroke-width="1.500" stroke-linecap="round"/>' +
    '{mouth}');

  // The build Perry, Clare and Chris share: shoulders, neck, ears and head.
  function man(shirt, skin, shade, thickNeck) {
    return '<path d="M9 100c2-16 17-22 41-22s39 6 41 22z" fill="' + shirt + '"/>' +
      (thickNeck ? '<path d="M31 58h38l3 24c-8 8-36 8-44 0z" fill="' + shade + '"/>'
        : '<path d="M40 68h20v13c-5 6-15 6-20 0z" fill="' + shade + '"/>') +
      '<ellipse cx="26" cy="50" rx="4.500" ry="7" fill="' + shade + '"/><ellipse cx="74" cy="50" rx="4.500" ry="7" fill="' + shade + '"/>' +
      '<path d="M50 14c-17 0-24 13-24 32 0 20 10 33 24 33s24-13 24-33c0-19-7-32-24-32z" fill="' + skin + '"/>' +
      '<path d="M50 49c-2.500 5-2.500 8 0 8s3.500-1 3.500-2" fill="none" stroke="' + shade + '" stroke-width="2" stroke-linecap="round"/>';
  }
  function brows(color, y) {
    return '<path d="M32 ' + y + 'c4-2.500 9-2.500 12.500-.5M55.500 ' + (y - 0.5) + 'c3.500-2 8.500-2 12.500.5" fill="none" stroke="' + color +
      '" stroke-width="2.800" stroke-linecap="round"/>';
  }

  // Light creases beside the mouth and under the eyes, for Perry's forties.
  function lines(color) {
    return '<path d="M37 58.500c-1.500 2-2 4-1.500 6M63 58.500c1.500 2 2 4 1.500 6M34.500 54.500c2.500 1.300 6 1.300 8.500 0M57 54.500c2.500 1.300 6 1.300 8.500 0M44 35.500c4-.8 8-.8 12 0"' +
      ' fill="none" stroke="' + color + '" stroke-width="1.400" stroke-linecap="round"/>';
  }

  // Perry: forties, short dark hair.
  var perry = face('#bfe3bd', man('#7a2f3a', '#f3c9aa', '#dba988') +
    '<path d="M25 47c-3-24 8-37 26-37 17 0 27 13 24 37-2-3-3-8-4-14-5-1-9-4-12-7-8 5-20 7-29 6-2 5-3 11-5 15z" fill="#2b211c"/>' +
    '<path d="M36 17c6-4 15-5 22-2" fill="none" stroke="#4a3a32" stroke-width="2" stroke-linecap="round"/>' +
    brows('#2b211c', 40.5) + eye(39, 47.5, '#5a3d28') + eye(61, 47.5, '#5a3d28') + lines('#d3a07f') + '{mouth}');

  // Clare: forties but youthful, short light blond hair, thin rectangular glasses.
  var clare = face('#d8cdf2', man('#3d7f8c', '#f8d5bd', '#e5b498').replace('0 20 10 33 24 33s24-13 24-33', '0 18 12 32 24 32s24-14 24-32') +
    '<path d="M25.500 45c-4-22 5-37 22-37 3-2 7-2 9 0 15 2 22 16 18 37-2-3-3-7-3.500-12-3-2-5-4-6-7-3 3-7 4-11 4 1-1 2-2 2-4-6 5-15 7-23 6-2 4-5 8-7.500 13z" fill="#f2d98b"/>' +
    '<path d="M34 20c3-5 8-7 14-7M55 13c5 1 9 4 11 8M40 23c5-1 9-3 12-6" fill="none" stroke="#fff0b8" stroke-width="2.200" stroke-linecap="round"/>' +
    '<circle cx="34.500" cy="59" r="4.500" fill="#f29a94" opacity=".4"/><circle cx="65.500" cy="59" r="4.500" fill="#f29a94" opacity=".4"/>' +
    brows('#c9a955', 39.5) + eye(39, 47.5, '#4f86ad') + eye(61, 47.5, '#4f86ad') +
    '<g fill="none" stroke="#3f454d" stroke-width="1.500"><g fill="#fff" fill-opacity=".16"><rect x="30" y="42.500" width="17.500" height="11" rx="1.800"/>' +
    '<rect x="52.500" y="42.500" width="17.500" height="11" rx="1.800"/></g><path d="M47.500 46c1.500-1.200 3.500-1.200 5 0M30 45.500l-3.500-1M70 45.500l3.500-1"/></g>' + '{mouth}');

  // White stubble down one side of the head: a pale shadow under fine flecks.
  // The other side is its mirror image.
  var STUBBLE = '<path d="M26.500 51c-.8-10 1.200-20 7-27 1.200 1.500 1.300 4 .6 6-1.800 6-2.200 14-4.300 21-1 .8-2.300.8-3.300 0z" fill="#e6e4e4" opacity=".55"/>' +
    '<path d="M30.4 40.7l0.2 .7M30.6 45.2l0.1 .7M30.8 43.7l0.2 .7M33.2 25.3l0.1 .7M28.7 49.0l0.2 .7M27.0 47.9l0.1 .7M28.8 36.7l0.1 .7M29.8 38.6l-0.2 .7M32.9 31.8l-0.2 .7M27.4 44.4l0.1 .7M27.2 45.2l0.2 .7M27.4 40.6l0.2 .7M34.3 24.5l0.1 .7M30.5 29.9l0.1 .7M29.3 50.0l0.2 .7M33.4 29.8l-0.2 .7M31.3 42.5l0.1 .7M29.3 33.9l0.2 .7M30.9 28.3l0.2 .7M31.4 32.3l-0.2 .7M29.9 33.3l-0.2 .7M28.4 45.8l0.2 .7M27.1 42.8l-0.2 .7M26.8 49.9l0.1 .7M30.9 34.0l-0.2 .7M29.9 48.7l-0.2 .7M31.0 38.1l0.2 .7M33.2 27.3l-0.2 .7M34.2 25.5l0.1 .7M32.3 26.9l0.2 .7M31.4 40.4l0.1 .7M32.7 33.3l-0.2 .7M28.6 38.7l0.1 .7M28.1 50.2l0.2 .7M29.2 35.1l0.1 .7M29.6 36.3l-0.2 .7M27.2 46.3l-0.2 .7M33.3 28.4l-0.2 .7M31.0 37.2l-0.2 .7M32.9 34.3l0.2 .7M29.0 37.5l0.2 .7M31.9 33.9l-0.2 .7M29.5 44.6l0.2 .7M30.3 41.8l-0.2 .7M29.4 41.4l0.1 .7M31.9 31.0l0.2 .7M31.6 36.5l0.1 .7M29.1 47.1l-0.2 .7M28.6 41.8l-0.2 .7M30.8 36.0l0.2 .7M32.2 30.2l-0.2 .7M32.3 25.9l0.1 .7M29.6 40.4l-0.2 .7M33.0 30.7l-0.2 .7M30.7 31.7l0.2 .7M31.8 39.6l-0.2 .7M28.4 40.3l-0.2 .7M29.9 31.5l0.2 .7M29.1 43.9l-0.2 .7M29.5 42.9l0.2 .7M29.9 34.5l0.1 .7M33.8 26.2l0.2 .7" fill="none" stroke="#fff" stroke-width=".75" stroke-linecap="round"/>';

  // Chris: fifties but youthful, bald with stubble at the sides, squinting eyes.
  function squint(x) {
    return '<path d="M' + (x - 6) + ' 48.500c3-3.400 9-3.400 12 0-3 2-9 2-12 0z" fill="#fff"/><circle cx="' + x + '" cy="48" r="1.900" fill="#3a5a6b"/>' +
      '<path d="M' + (x - 6.5) + ' 48.700c3-4 10-4 13 0" fill="none" stroke="#5a3a2a" stroke-width="2.200" stroke-linecap="round"/>';
  }
  var chris = face('#a9d9e0', man('#3f5f8f', '#f5cdb0', '#dda988', true) +
    '<ellipse cx="42" cy="23" rx="8" ry="3.600" fill="#fff" opacity=".5" transform="rotate(-16 42 23)"/>' +
    STUBBLE + '<g transform="translate(100 0) scale(-1 1)">' + STUBBLE + '</g>' +
    brows('#5f4636', 41) + squint(39) + squint(61) + '{mouth}');

  // Each mouth, usual then sad. The sad ones come with a tear.
  function frown(x, y, color) {
    return '<path d="M' + (x - 8) + ' ' + (y + 5) + 'c4-6.500 12-6.500 16 0" fill="none" stroke="' + color + '" stroke-width="2.800" stroke-linecap="round"/>';
  }
  function tear(x, y) {
    return '<path d="M' + x + ' ' + y + 'c-2 4-3.500 5.500-3.500 7.500a3.500 3.500 0 0 0 7 0c0-2-1.500-3.500-3.500-7.500z" fill="#4db4f0"/>';
  }
  var mouths = [
    ['<path d="M41 66c5 6 13 6 18 0" fill="none" stroke="#b84a55" stroke-width="2.600" stroke-linecap="round"/>',
      frown(50, 64, '#b84a55') + tear(35, 57)],
    ['<path d="M41 66c5 5 13 5 18 0-5-2-13-2-18 0z" fill="#fff" stroke="#a8524d" stroke-width="1.500"/>',
      frown(50, 64, '#e2968c') + tear(34, 53)],
    ['<path d="M40.500 61c5 2.600 14 2.600 19 0-2 10-17 10-19 0z" fill="#cc3f52"/><path d="M43 62.800c5 1.300 9 1.300 14 0-2.500 4-11.500 4-14 0z" fill="#fff"/>',
      frown(50, 60, '#cc3f52') + tear(38, 53)],
    ['<path d="M40 63c5 2.500 15 2.500 20 0-2 9-18 9-20 0z" fill="#fff" stroke="#a8524d" stroke-width="1.600" stroke-linejoin="round"/>',
      frown(50, 63, '#a8524d') + tear(34, 54)],
    ['<path d="M41 63.500c4 6.500 14 6.500 18 0" fill="none" stroke="#b8545a" stroke-width="2.800" stroke-linecap="round"/>',
      frown(50, 63, '#b8545a') + tear(34, 54)],
    ['<path d="M41.500 65.500h17" fill="none" stroke="#a8524d" stroke-width="2.800" stroke-linecap="round"/>',
      frown(50, 63, '#a04f48') + tear(33, 54)]
  ];

  function set(mood) {
    return [''].concat([pat, bill, rhonda, perry, clare, chris].map(function (f, i) { return f.replace('{mouth}', mouths[i][mood]); }));
  }

  root.EuchreFaces = set(0);
  root.EuchreSadFaces = set(1);
})(this);
