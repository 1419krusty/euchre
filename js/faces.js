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
    '<path d="M15 100c2-16 14-22 35-22s33 6 35 22z" fill="#2f5d8a"/>' +
    '<path d="M41.500 68h17v13c-5 5.500-12 5.500-17 0z" fill="#dba988"/>' +
    '<ellipse cx="27.500" cy="50" rx="4.500" ry="7" fill="#e8b897"/><ellipse cx="72.500" cy="50" rx="4.500" ry="7" fill="#e8b897"/>' +
    '<path d="M50 13c-15.500 0-22.500 13-22.500 32 0 21 9.500 35 22.500 35s22.500-14 22.500-35c0-19-7-32-22.500-32z" fill="#f3c9aa"/>' +
    '<ellipse cx="41" cy="23" rx="8" ry="4" fill="#fff" opacity=".45" transform="rotate(-20 41 23)"/>' +
    '<path d="M27.500 51c.8 20 9 31 22.500 31s21.700-11 22.500-31c-2.500 6-5 9-8.500 9-5 0-8.500-2-14-2s-9 2-14 2c-3.500 0-6-3-8.500-9z" fill="#6a4d3b"/>' +
    '{mouth}' +
    '<path d="M50 48c-3 5-3 8 0 8s4-1 4-2" fill="none" stroke="#c78f6e" stroke-width="1.800" stroke-linecap="round"/>' +
    '<path d="M32 34.500c4-2 8-2 12 0M56 34.500c4-2 8-2 12 0" fill="none" stroke="#5a4032" stroke-width="2.600" stroke-linecap="round"/>' +
    eye(39, 47, '#6b4a2f') + eye(61, 47, '#6b4a2f') +
    '<g fill="#fff" fill-opacity=".14" stroke="#17191d" stroke-width="3.2" stroke-linejoin="round">' +
    '<path d="M29 40.500h18.500c.8 8-2 14-8.800 14s-10-5-9.700-14zM52.500 40.500H71c.3 9-3 14-9.700 14s-9.600-6-8.800-14z"/></g>' +
    '<path d="M47.500 43.500c1.500-1.500 3.500-1.500 5 0M29 43l-2-.5M71 43l2-.5" fill="none" stroke="#17191d" stroke-width="3"/>');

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
  // A thick neck comes with a wider jaw.
  function man(shirt, skin, shade, thickNeck) {
    return '<path d="M9 100c2-16 17-22 41-22s39 6 41 22z" fill="' + shirt + '"/>' +
      (thickNeck ? '<path d="M31 58h38l3 24c-8 8-36 8-44 0z" fill="' + shade + '"/>'
        : '<path d="M40 68h20v13c-5 6-15 6-20 0z" fill="' + shade + '"/>') +
      '<ellipse cx="26" cy="50" rx="4.500" ry="7" fill="' + shade + '"/><ellipse cx="74" cy="50" rx="4.500" ry="7" fill="' + shade + '"/>' +
      '<path d="M50 14c-17 0-24 13-24 32 ' + (thickNeck ? '0 20 10 33 24 33s24-13 24-33' : '0 18 12 32 24 32s24-14 24-32') +
        'c0-19-7-32-24-32z" fill="' + skin + '"/>' +
      '<path d="M50 49c-2.500 5-2.500 8 0 8s3.500-1 3.500-2" fill="none" stroke="' + shade + '" stroke-width="2" stroke-linecap="round"/>';
  }
  function brows(color, y) {
    return '<path d="M32 ' + y + 'c4-2.500 9-2.500 12.500-.5M55.500 ' + (y - 0.5) + 'c3.500-2 8.500-2 12.500.5" fill="none" stroke="' + color +
      '" stroke-width="2.800" stroke-linecap="round"/>';
  }

  function cheeks(color) {
    return '<g fill="' + color + '" opacity=".4"><circle cx="34.500" cy="59" r="4.500"/><circle cx="65.500" cy="59" r="4.500"/></g>';
  }

  // Perry: forties but youthful, short dark hair.
  var perry = face('#bfe3bd', man('#7a2f3a', '#f3c9aa', '#dba988') +
    '<path d="M25.500 46c-4-21 4-35 19-37 4-3 9-3 12-1 15 1 22 16 18 38-2-3-3-7-3.500-12-3-1-6-3-8-6-3 3-7 4-10 4 1-1 1.500-2 1.500-3-6 4-14 5-22 4-3 3-5 7-7 13z" fill="#2b211c"/>' +
    '<path d="M35 19c4-4 9-6 14-6M56 12c5 1 9 4 11 8" fill="none" stroke="#5a463c" stroke-width="2" stroke-linecap="round"/>' +
    cheeks('#f08f80') + brows('#2b211c', 40) + eye(39, 47.5, '#5a3d28') + eye(61, 47.5, '#5a3d28') + '{mouth}');

  // Clare: forties but youthful, short light blond hair, thin rectangular glasses.
  var clare = face('#d8cdf2', man('#3d7f8c', '#f8d5bd', '#e5b498') +
    '<path d="M25.500 45c-4-22 5-37 22-37 3-2 7-2 9 0 15 2 22 16 18 37-2-3-3-7-3.500-12-3-2-5-4-6-7-3 3-7 4-11 4 1-1 2-2 2-4-6 5-15 7-23 6-2 4-5 8-7.500 13z" fill="#f2d98b"/>' +
    '<path d="M34 20c3-5 8-7 14-7M55 13c5 1 9 4 11 8M40 23c5-1 9-3 12-6" fill="none" stroke="#fff0b8" stroke-width="2.200" stroke-linecap="round"/>' +
    cheeks('#f29a94') + brows('#c9a955', 39.5) + eye(39, 47.5, '#4f86ad') + eye(61, 47.5, '#4f86ad') +
    '<g fill="none" stroke="#3f454d" stroke-width="1.500"><g fill="#fff" fill-opacity=".16"><rect x="30" y="42.500" width="17.500" height="11" rx="1.800"/>' +
    '<rect x="52.500" y="42.500" width="17.500" height="11" rx="1.800"/></g><path d="M47.500 46c1.500-1.200 3.500-1.200 5 0M30 45.500l-3.500-1M70 45.500l3.500-1"/></g>' + '{mouth}');

  // White stubble all over the head: a pale shadow under fine flecks. The flecks
  // cover the left half, and the other half is their mirror image.
  var STUBBLE = '<path d="M26.500 51c-.5-2-.5-4-.5-5 0-19 7-32 24-32s24 13 24 32c0 1 0 3-.5 5-1 .8-2.300.8-3.300.5-2.300-7-2.700-14-4.700-20-3.500-3.500-9.500-4-15.500-4s-12 .5-15.500 4c-2 6-2.400 13-4.700 20-1 .3-2.300.3-3.300-.5z" fill="#e6e4e4" opacity=".6"/>';
  var FLECKS = '<path d="M41.5 17.0l.2 .7M38.8 27.6l-.2 .7M49.2 16.1l-.2 .7M46.4 24.9l.2 .7M30.3 35.4l-.2 .7M36.8 25.2l.2 .7M31.8 35.1l-.2 .7M43.4 24.8l-.2 .7M49.3 18.7l.1 .7M29.6 32.1l.2 .7M26.9 38.5l.2 .7M27.4 39.7l.2 .7M27.4 42.1l.1 .7M32.6 29.4l.1 .7M48.8 19.8l.1 .7M31.6 31.9l.2 .7M40.0 23.9l-.2 .7M35.3 28.8l.2 .7M28.5 37.3l.1 .7M26.6 46.0l-.2 .7M40.6 19.8l.1 .7M32.0 26.9l.1 .7M34.2 24.0l-.2 .7M45.7 20.2l.2 .7M38.6 19.7l.2 .7M30.0 42.3l.1 .7M33.8 22.5l.1 .7M31.4 33.1l.1 .7M32.2 39.4l-.2 .7M43.3 20.5l.2 .7M29.5 44.2l.2 .7M45.7 22.0l.1 .7M32.0 25.0l.2 .7M29.1 47.3l.1 .7M36.5 21.0l.2 .7M33.8 33.1l.2 .7M28.5 34.6l.2 .7M48.4 23.8l.1 .7M28.9 30.4l.2 .7M29.7 40.3l.2 .7M30.7 25.9l-.2 .7M27.5 50.0l-.2 .7M45.5 23.7l-.2 .7M27.7 48.3l-.2 .7M28.0 45.3l-.2 .7M36.8 26.6l-.2 .7M38.5 23.0l.1 .7M33.4 25.4l.1 .7M37.9 20.8l-.2 .7M48.2 18.2l-.2 .7M35.6 26.9l.1 .7M32.7 23.1l-.2 .7M33.0 31.0l.1 .7M33.4 27.3l.2 .7M27.0 44.6l-.2 .7M29.3 33.3l-.2 .7M43.5 23.5l.2 .7M43.4 21.8l.2 .7M37.8 28.2l.2 .7M42.1 24.9l.2 .7M37.1 18.7l.1 .7M47.3 21.6l-.2 .7M36.7 24.1l.1 .7M46.0 18.7l.2 .7M34.6 29.9l.2 .7M43.1 16.2l.1 .7M31.7 23.7l.2 .7M46.8 15.2l.1 .7M35.2 22.5l-.2 .7M42.2 21.6l-.2 .7M49.1 25.7l.1 .7M31.3 41.9l-.2 .7M31.3 29.5l.2 .7M29.5 28.6l.1 .7M48.9 21.9l-.2 .7M30.6 27.5l.1 .7M44.2 15.9l.2 .7M48.4 15.3l.2 .7M40.5 26.2l.1 .7M44.6 17.3l-.2 .7M28.3 32.4l.2 .7M41.8 18.8l.1 .7M33.4 34.9l.1 .7M38.0 25.9l-.2 .7M29.8 48.2l-.2 .7M40.0 21.8l.1 .7M35.6 23.9l.1 .7M32.3 37.6l-.2 .7M43.8 26.2l-.2 .7M46.9 26.3l.2 .7M39.6 25.5l.1 .7M31.0 36.9l.2 .7M27.6 35.7l.1 .7M34.8 26.0l-.2 .7M46.5 17.7l.2 .7M40.9 27.2l.2 .7M30.0 30.2l-.2 .7M47.1 23.0l.2 .7M33.8 21.2l.1 .7M29.4 36.2l.2 .7M30.4 38.0l-.2 .7M31.0 39.1l.2 .7M28.9 49.9l.1 .7M31.2 43.3l.1 .7M41.6 23.4l-.2 .7M38.0 24.2l.1 .7M43.4 17.4l-.2 .7M30.0 45.5l.1 .7M28.1 43.5l.2 .7M47.7 16.7l-.2 .7M45.9 16.1l.2 .7M45.3 26.5l-.2 .7M34.7 20.3l.2 .7M35.7 19.3l.2 .7M39.8 17.6l-.2 .7M38.2 18.4l.2 .7M41.1 15.9l-.2 .7M45.4 25.4l.1 .7M41.0 21.0l.1 .7M47.5 20.3l-.2 .7M44.0 18.5l.1 .7M30.5 33.8l.1 .7M42.2 26.6l.2 .7M27.1 37.0l.2 .7M39.2 21.0l.1 .7M28.6 40.9l.1 .7M29.8 39.0l-.2 .7M49.8 14.6l.1 .7M34.4 27.9l.1 .7M42.2 19.9l-.2 .7M36.9 22.9l-.2 .7M40.7 24.9l.1 .7M31.0 44.7l.1 .7M26.5 47.2l-.2 .7M44.1 19.7l.2 .7M27.8 46.8l.2 .7M36.3 28.1l.2 .7M44.9 21.0l.2 .7M32.2 36.5l.2 .7M32.6 32.6l.1 .7M31.1 30.7l.1 .7M31.7 28.2l.1 .7M28.2 38.5l.2 .7M26.8 41.0l.2 .7M39.6 19.1l-.2 .7M30.9 40.5l.2 .7M47.2 18.8l-.2 .7M26.8 43.2l.1 .7M38.5 17.1l.1 .7M44.7 22.5l.1 .7M30.4 46.5l-.2 .7M44.9 14.9l-.2 .7M33.7 31.8l-.2 .7M35.4 25.1l.2 .7M41.1 22.1l.1 .7M49.6 24.2l-.2 .7M32.9 24.3l.2 .7M47.8 25.4l.2 .7M27.7 33.7l.2 .7M26.7 49.1l-.2 .7M33.7 29.1l.1 .7M37.0 20.0l.1 .7M49.4 23.0l.2 .7M32.6 33.7l.1 .7M43.0 19.0l-.2 .7M37.7 21.9l.1 .7M49.0 17.3l-.2 .7M28.6 42.1l.2 .7M40.7 18.5l-.2 .7M30.0 49.3l-.2 .7M31.9 40.9l-.2 .7M42.5 22.8l.2 .7M47.3 24.1l.1 .7M29.2 43.1l-.2 .7M44.4 24.5l.2 .7M29.0 46.1l-.2 .7M40.0 16.4l-.2 .7M28.7 48.8l-.2 .7M39.1 26.5l-.2 .7M49.6 20.7l.1 .7" fill="none" stroke="#fff" stroke-width=".75" stroke-linecap="round"/>';

  // Chris: fifties but youthful, white stubble all over his head, squinting eyes.
  function squint(x) {
    return '<path d="M' + (x - 6) + ' 48.500c3-3.400 9-3.400 12 0-3 2-9 2-12 0z" fill="#fff"/><circle cx="' + x + '" cy="48" r="1.900" fill="#3a5a6b"/>' +
      '<path d="M' + (x - 6.5) + ' 48.700c3-4 10-4 13 0" fill="none" stroke="#5a3a2a" stroke-width="2.200" stroke-linecap="round"/>';
  }
  var chris = face('#a9d9e0', man('#3f5f8f', '#f5cdb0', '#dda988', true) +
    STUBBLE + FLECKS + '<g transform="translate(100 0) scale(-1 1)">' + FLECKS + '</g>' +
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
