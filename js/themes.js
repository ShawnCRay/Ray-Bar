/*
 * Ray Bar seasonal themes: the decorations that go up on the wall.
 * The colors and textures live in css/themes.css; this file draws the parts
 * that need shapes (string lights, wreaths, hats) and tells the sign which
 * letter plates and price icons each theme uses.
 */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  /* Letter plates for the bar name, dealt so neighbours never match. */
  var TILE_DECKS = {
    none: ['marquee', 'rust', 'enamel', 'wood', 'caution', 'cardboard', 'diner', 'letterboard', 'spray', 'chalk'],
    wasteland: ['marquee', 'rust', 'enamel', 'wood', 'caution', 'cardboard', 'diner', 'letterboard', 'spray', 'chalk'],
    atomic: ['orn orn-pink', 'orn orn-aqua', 'orn orn-gold', 'orn orn-silver', 'orn orn-red', 'orn orn-lime', 'orn orn-blue'],
    classic: ['ginger', 'knit', 'candy', 'gold', 'felt', 'wrap', 'snowcard', 'plaid']
  };

  /* Extra Google Fonts a theme needs. Loaded only when the theme is on. */
  var FONTS = {
    wasteland: 'Yellowtail',
    atomic: 'Yellowtail',
    classic: 'Mountains+of+Christmas:wght@400;700'
  };

  /* String lights across the top of the wall. Sizes are in em. */
  var LIGHTS = {
    wasteland: {
      hook: 0.32, sag: 1.5, spacing: 1.9, bulb: 'c9', wire: 'wire', jitter: 16, scale: [1.1, 1.45],
      colors: ['#ff3b2f', '#39e66b', '#ffb22e', '#4aa8ff', '#9dff4a'], dead: 0.12, flicker: 2,
      rad: 0.1, trinketEvery: 3
    },
    atomic: {
      hook: 0.3, sag: 1.5, spacing: 2.05, bulb: 'round', wire: 'tinsel', jitter: 5, scale: [1.3, 1.3],
      colors: ['#ff7eb6', '#4fe3d8', '#ffd34d', '#b6f24a', '#9fb5ff'], dead: 0, flicker: 0
    },
    classic: {
      hook: 0.5, sag: 1.25, spacing: 0.7, bulb: 'fairy', wire: 'garland', jitter: 0, scale: [1.3, 1.3],
      colors: ['#ffe2a0'], dead: 0, flicker: 0
    }
  };

  function svg(viewBox, cls, inner) {
    var node = document.createElementNS(SVG_NS, 'svg');
    node.setAttribute('viewBox', viewBox);
    node.setAttribute('class', cls);
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = inner;
    return node;
  }

  function n(value) {
    return Math.round(value * 1000) / 1000;
  }

  function loadFonts(theme) {
    if (!FONTS[theme] || document.getElementById('theme-font-' + theme)) return;
    var link = document.createElement('link');
    link.id = 'theme-font-' + theme;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + FONTS[theme] + '&display=swap';
    document.head.appendChild(link);
  }

  /* ---------- Small pieces ---------- */

  function santaHat(theme) {
    if (theme !== 'wasteland' && theme !== 'classic') return null;
    var worn = theme === 'wasteland';
    var red = worn ? '#93231b' : '#d0202e';
    var dark = worn ? '#5e140f' : '#8e1020';
    var fur = worn ? '#d9d2c3' : '#fbfbf8';
    var furShade = worn ? '#a59d8c' : '#cfd8dc';
    return svg('0 0 64 52', 'hat',
      '<defs><linearGradient id="hat-red-' + theme + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="' + red + '"/><stop offset="1" stop-color="' + dark + '"/></linearGradient></defs>' +
      '<path d="M7 38 C12 20 24 6 44 5 C52 4.6 57 8 58 14 C50 13 44 18 46 38 Z" fill="url(#hat-red-' + theme + ')"/>' +
      (worn
        ? '<path d="M24 22 l9 -2 l2 8 l-9 2 Z" fill="#5b4632"/><path d="M25 21.5 l1 8 M28 21 l1 8 M31 20.3 l1 8" stroke="#2b2118" stroke-width=".8"/>'
        : '') +
      '<rect x="2" y="34" width="50" height="13" rx="6.5" fill="' + fur + '"/>' +
      '<rect x="2" y="41" width="50" height="6" rx="3" fill="' + furShade + '" opacity=".55"/>' +
      '<circle cx="58" cy="14" r="6.5" fill="' + fur + '"/>' +
      '<circle cx="60" cy="16.5" r="3.4" fill="' + furShade + '" opacity=".55"/>');
  }

  /* A little glass ornament, for prices on the Classic Christmas sign. */
  function priceIcon(theme) {
    if (theme !== 'classic') return null;
    return svg('0 0 24 24', 'cap orn-icon',
      '<rect x="9.2" y="1.6" width="5.6" height="3.6" rx=".8" fill="#d9b45a"/>' +
      '<circle cx="12" cy="14" r="8.6" fill="currentColor"/>' +
      '<path d="M3.6 12.6 h16.8" stroke="rgba(0,0,0,.28)" stroke-width="1.3"/>' +
      '<ellipse cx="8.6" cy="10.4" rx="2.4" ry="1.5" fill="#fff" opacity=".55"/>');
  }

  function needleRing(cx, cy, r, from, to, step, rand, palette, size) {
    var out = '';
    for (var a = from; a <= to; a += step) {
      for (var k = 0; k < 3; k++) {
        var ang = (a + (rand() - 0.5) * step) * Math.PI / 180;
        var rr = r + (rand() - 0.5) * size * 0.9;
        var x = cx + rr * Math.cos(ang);
        var y = cy + rr * Math.sin(ang);
        var rot = a + 90 + (rand() - 0.5) * 70;
        out += '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(size * (0.8 + rand() * 0.5)) + '" ry="' + n(size * 0.36) +
          '" transform="rotate(' + n(rot) + ' ' + n(x) + ' ' + n(y) + ')" fill="' + palette[Math.floor(rand() * palette.length)] + '"/>';
      }
    }
    return out;
  }

  function bow(x, y, s, color, shade) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M0 0 C-4 6 -6 14 -9 20 L-5 19 L-3 23 C-1 15 0 8 0 0 Z" fill="' + shade + '"/>' +
      '<path d="M0 0 C4 6 6 14 9 20 L5 19 L3 23 C1 15 0 8 0 0 Z" fill="' + shade + '"/>' +
      '<path d="M0 0 C-6 -9 -15 -9 -14 -2 C-13 4 -6 3 0 0 Z" fill="' + color + '"/>' +
      '<path d="M0 0 C6 -9 15 -9 14 -2 C13 4 6 3 0 0 Z" fill="' + color + '"/>' +
      '<ellipse cx="0" cy="0" rx="3" ry="2.6" fill="' + shade + '"/></g>';
  }

  /* ---------- Scavenged ornaments ---------- */

  var CAP_PAINT = ['#c9a227', '#b8352a', '#3c6fa8', '#c9a227', '#7d8c3a'];
  var GLASS_FADED = ['#b5584f', '#5f9690', '#c4a24c', '#8a77a8', '#a8b4b8'];

  function capShape(cx, cy, r, color) {
    var pts = '';
    for (var i = 0; i < 32; i++) {
      var ang = Math.PI * i / 16;
      var rr = i % 2 ? r * 0.86 : r;
      pts += (i ? ' ' : '') + n(cx + rr * Math.cos(ang)) + ',' + n(cy + rr * Math.sin(ang));
    }
    return '<polygon points="' + pts + '" fill="' + color + '"/>' +
      '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r * 0.62) + '" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="' + n(r * 0.12) + '"/>' +
      '<path d="M' + n(cx - r * 0.4) + ' ' + n(cy + r * 0.1) + ' l' + n(r * 0.5) + ' ' + n(-r * 0.3) + '" stroke="#e9e4d8" stroke-width="' + n(r * 0.1) + '" opacity=".6"/>';
  }

  function glassShape(cx, cy, r, color, chipped) {
    return '<rect x="' + n(cx - r * 0.3) + '" y="' + n(cy - r * 1.22) + '" width="' + n(r * 0.6) + '" height="' + n(r * 0.34) + '" rx="' + n(r * 0.06) + '" fill="#8f826a"/>' +
      '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + color + '"/>' +
      '<circle cx="' + n(cx + r * 0.15) + '" cy="' + n(cy + r * 0.2) + '" r="' + n(r * 0.8) + '" fill="rgba(0,0,0,.18)"/>' +
      '<ellipse cx="' + n(cx - r * 0.38) + '" cy="' + n(cy - r * 0.35) + '" rx="' + n(r * 0.24) + '" ry="' + n(r * 0.16) + '" fill="#fff" opacity=".55"/>' +
      (chipped ? '<path d="M' + n(cx + r * 0.55) + ' ' + n(cy - r * 0.75) + ' l' + n(r * 0.42) + ' ' + n(r * 0.3) + ' l' + n(-r * 0.2) + ' ' + n(r * 0.32) + ' Z" fill="#1a1714"/>' : '');
  }

  function canShape(cx, top, w, h) {
    return '<rect x="' + n(cx - w / 2) + '" y="' + n(top) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + n(w * 0.08) + '" fill="#a9aca4"/>' +
      '<rect x="' + n(cx - w / 2) + '" y="' + n(top + h * 0.28) + '" width="' + n(w) + '" height="' + n(h * 0.42) + '" fill="#b5452f"/>' +
      '<rect x="' + n(cx - w / 2) + '" y="' + n(top + h * 0.4) + '" width="' + n(w) + '" height="' + n(h * 0.12) + '" fill="#e7dcc0" opacity=".85"/>' +
      '<path d="M' + n(cx - w / 2) + ' ' + n(top + h * 0.1) + ' h' + n(w) + ' M' + n(cx - w / 2) + ' ' + n(top + h * 0.9) + ' h' + n(w) + '" stroke="rgba(0,0,0,.3)" stroke-width="' + n(w * 0.06) + '"/>' +
      '<rect x="' + n(cx - w / 2) + '" y="' + n(top) + '" width="' + n(w * 0.22) + '" height="' + n(h) + '" fill="#fff" opacity=".18"/>';
  }

  function forkShape(cx, top, len) {
    var w = len * 0.06;
    return '<path d="M' + n(cx) + ' ' + n(top) + ' l' + n(len * 0.05) + ' ' + n(len * 0.55) + ' l' + n(len * 0.12) + ' ' + n(len * 0.12) + '" stroke="#c7cbc8" stroke-width="' + n(w * 1.6) + '" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + n(cx + len * 0.17) + ' ' + n(top + len * 0.67) + ' l' + n(len * 0.02) + ' ' + n(len * 0.33) +
      ' m' + n(len * 0.07) + ' ' + n(-len * 0.31) + ' l' + n(len * 0.1) + ' ' + n(len * 0.26) +
      ' m' + n(-len * 0.24) + ' ' + n(-len * 0.24) + ' l' + n(-len * 0.08) + ' ' + n(len * 0.3) +
      ' m' + n(len * 0.04) + ' ' + n(-len * 0.32) + ' l' + n(-len * 0.12) + ' ' + n(len * 0.2) + '" stroke="#c7cbc8" stroke-width="' + n(w) + '" fill="none" stroke-linecap="round"/>';
  }

  /* One scavenged ornament hanging on a string from (x, y). Units are em. */
  function trinket(x, y, kind, rand, size) {
    var len = 0.25 + rand() * 0.45;
    var tilt = (rand() - 0.5) * 18;
    var s = size || 1;
    var out = '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(tilt) + ')">' +
      '<line x1="0" y1="0" x2="0" y2="' + n(len) + '" stroke="#b9b2a0" stroke-width=".025"/>';
    var top = len;
    if (kind === 'cap') out += capShape(0, top + 0.24 * s, 0.24 * s, CAP_PAINT[Math.floor(rand() * CAP_PAINT.length)]);
    else if (kind === 'can') out += canShape(0, top, 0.34 * s, 0.48 * s);
    else if (kind === 'fork') out += forkShape(0, top, 0.85 * s);
    else if (kind === 'rad') {
      out += '<circle class="rad-glow" cx="0" cy="' + n(top + 0.3 * s) + '" r="' + n(0.75 * s) + '" fill="url(#rb-rad)"/>' +
        glassShape(0, top + 0.3 * s, 0.22 * s, '#9dff4a', false);
    } else out += glassShape(0, top + 0.3 * s, 0.22 * s, GLASS_FADED[Math.floor(rand() * GLASS_FADED.length)], rand() < 0.5);
    return out + '</g>';
  }

  var TRINKETS = ['cap', 'glass', 'can', 'cap', 'fork', 'glass', 'rad', 'cap'];

  /* Something scavenged, hung off the side of a sign. */
  function signDecor(theme, rand) {
    if (theme !== 'wasteland' || rand() < 0.35) return null;
    var kind = ['cap', 'glass', 'can', 'cap', 'rad'][Math.floor(rand() * 5)];
    var side = rand() < 0.5 ? 'left' : 'right';
    var node = svg('-1 -0.2 2 2.8', 'sign-trinket ' + side,
      '<defs>' + radGradient() + '</defs>' + trinket(0, 0, kind, rand, 2.1) +
      '<circle cx="0" cy="0" r=".09" fill="#5f5a52"/>');
    return node;
  }

  function radGradient() {
    return '<radialGradient id="rb-rad"><stop offset="0" stop-color="#9dff4a" stop-opacity=".75"/>' +
      '<stop offset=".4" stop-color="#7dff3a" stop-opacity=".25"/><stop offset="1" stop-color="#7dff3a" stop-opacity="0"/></radialGradient>';
  }

  /* Some letters of the bar name are chipped pre-war glass ornaments. */
  function tileFor(theme, index) {
    if (theme !== 'wasteland' || index % 3 !== 1) return null;
    return index % 2 ? 'orn orn-worn worn-red' : 'orn orn-worn worn-teal';
  }

  /* ---------- Corner decorations (left of the bar name) ---------- */

  /* A dented pre-war aluminum tree, propped on rebar in a hubcap, hung with scavenged junk. */
  function scrapTree(rand) {
    var tiers = '';
    var rows = [[18, 33, 9], [27, 45, 15], [38, 58, 21], [51, 73, 27], [66, 90, 33]];
    rows.forEach(function (row, i) {
      var top = row[0];
      var bottom = row[1];
      var half = row[2];
      var lean = i === 2 ? 4 : (i === 4 ? -2 : 0);
      var rusty = i === 3;
      tiers += '<g transform="rotate(' + lean + ' 45 ' + top + ')">';
      tiers += '<polygon points="45,' + (top - 6) + ' ' + (45 - half) + ',' + bottom + ' ' + (45 + half) + ',' + bottom + '" fill="' + (rusty ? 'url(#rust-tier)' : 'url(#alu-old)') + '"/>';
      if (!rusty) {
        for (var k = -half; k <= half; k += 2.2) {
          if (rand() < 0.22) continue; // missing branches
          tiers += '<line x1="45" y1="' + (top - 2) + '" x2="' + n(45 + k) + '" y2="' + n(bottom + rand() * 1.4) +
            '" stroke="' + (rand() < 0.5 ? '#e8ece9' : '#8d9893') + '" stroke-width=".55" opacity=".85"/>';
        }
      } else {
        tiers += '<circle cx="' + (45 - half * 0.5) + '" cy="' + (bottom - 4) + '" r=".9" fill="#d8d2c4"/>' +
          '<circle cx="' + (45 + half * 0.55) + '" cy="' + (bottom - 4) + '" r=".9" fill="#d8d2c4"/>';
      }
      tiers += '</g>';
    });
    var junk = capShape(37, 40, 3.3, '#b8352a') + glassShape(55, 52, 3.6, '#5f9690', true) +
      capShape(30, 66, 3.3, '#c9a227') + canShape(57, 62, 5, 7) +
      '<circle cx="44" cy="80" r="7" fill="url(#rb-rad)"/>' + glassShape(44, 80, 3.6, '#9dff4a', false) +
      glassShape(26, 85, 3.4, '#c4a24c', false) + capShape(66, 85, 3.3, '#3c6fa8');
    var lights = '';
    [[33, 31, '#ff3b2f'], [52, 40, '#39e66b'], [28, 52, '#ffb22e'], [61, 70, '#4aa8ff'], [35, 74, '#55534d'], [70, 89, '#ff3b2f'], [20, 90, '#39e66b']].forEach(function (b) {
      lights += (b[2] === '#55534d' ? '' : '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="4" fill="' + b[2] + '" opacity=".28"/>') +
        '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="1.3" fill="' + b[2] + '"/>';
    });
    var star = '';
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var r = i % 2 ? 3.6 : 9;
      star += (i ? ' ' : '') + n(45 + r * Math.cos(ang)) + ',' + n(9 + r * Math.sin(ang));
    }
    var spokes = '';
    for (var a = 0; a < 360; a += 30) {
      var rad = a * Math.PI / 180;
      spokes += '<line x1="45" y1="106" x2="' + n(45 + 19 * Math.cos(rad)) + '" y2="' + n(106 + 5 * Math.sin(rad)) + '" stroke="#7f8884" stroke-width=".8"/>';
    }
    return svg('0 0 90 116', 'corner corner-tree corner-scrap',
      '<defs><linearGradient id="alu-old" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#6f7a74"/><stop offset=".45" stop-color="#d3d8d3"/><stop offset="1" stop-color="#848f89"/></linearGradient>' +
        '<linearGradient id="rust-tier" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a4823"/><stop offset=".5" stop-color="#6a3018"/><stop offset="1" stop-color="#9a5a2b"/></linearGradient>' +
        radGradient() + '</defs>' +
      '<ellipse cx="45" cy="106" rx="23" ry="6.5" fill="#9aa39e"/>' + spokes +
      '<ellipse cx="45" cy="106" rx="7" ry="2" fill="#c9d0cc"/>' +
      '<path d="M36 103 q4 3 9 1" stroke="#5b625e" stroke-width="1.2" fill="none"/>' +
      '<rect x="43.4" y="12" width="3.2" height="94" fill="#6b3b22"/>' +
      '<path d="M43.4 20 h3.2 M43.4 30 h3.2 M43.4 40 h3.2 M43.4 50 h3.2 M43.4 60 h3.2 M43.4 70 h3.2 M43.4 80 h3.2 M43.4 90 h3.2 M43.4 100 h3.2" stroke="#3e2112" stroke-width="1.2"/>' +
      tiers + lights + junk +
      '<g transform="rotate(14 45 9)"><polygon points="' + star + '" fill="#b9bdb8" stroke="#7c827e" stroke-width=".8"/>' +
        '<circle cx="45" cy="9" r="2.4" fill="none" stroke="#7c827e" stroke-width=".7"/></g>');
  }


  function aluminumTree() {
    var tiers = '';
    var rows = [[14, 30, 9], [24, 42, 15], [36, 56, 21], [50, 72, 28], [66, 90, 35]];
    rows.forEach(function (row, i) {
      var top = row[0];
      var bottom = row[1];
      var half = row[2];
      tiers += '<polygon points="40,' + (top - 6) + ' ' + (40 - half) + ',' + bottom + ' ' + (40 + half) + ',' + bottom + '" fill="url(#alu)"/>';
      for (var k = -half; k <= half; k += 2.2) {
        tiers += '<line x1="40" y1="' + (top - 2) + '" x2="' + n(40 + k) + '" y2="' + (bottom + (i % 2 ? 1.2 : 0.6)) +
          '" stroke="' + (Math.abs(k) % 4.4 < 2.2 ? '#ffffff' : '#9fb0b8') + '" stroke-width=".55" opacity=".85"/>';
      }
    });
    var balls = [[33, 36, '#ff7eb6'], [47, 47, '#4fe3d8'], [28, 63, '#ffd34d'], [50, 66, '#ff7eb6'], [38, 52, '#b6f24a'],
      [22, 84, '#4fe3d8'], [60, 86, '#ffd34d'], [42, 82, '#ff7eb6'], [57, 50, '#ffd34d']];
    var ornaments = balls.map(function (b) {
      return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="3.6" fill="' + b[2] + '"/>' +
        '<circle cx="' + (b[0] - 1.1) + '" cy="' + (b[1] - 1.2) + '" r="1.1" fill="#fff" opacity=".75"/>';
    }).join('');
    var star = '';
    for (var i = 0; i < 16; i++) {
      var ang = i * Math.PI / 8;
      var r = i % 2 ? 3.2 : 9;
      star += (i ? ' ' : '') + n(40 + r * Math.cos(ang)) + ',' + n(7 + r * Math.sin(ang));
    }
    return svg('0 0 80 112', 'corner corner-tree',
      '<defs><linearGradient id="alu" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#8fa1aa"/><stop offset=".45" stop-color="#f4f8fa"/><stop offset="1" stop-color="#a7b6bd"/></linearGradient>' +
        '<radialGradient id="tree-glow"><stop offset="0" stop-color="#ff7eb6" stop-opacity=".55"/><stop offset="1" stop-color="#ff7eb6" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="40" cy="104" rx="36" ry="7" fill="url(#tree-glow)"/>' +
      '<rect x="38.6" y="88" width="2.8" height="14" fill="#c9d3d8"/>' +
      '<path d="M40 101 L28 108 M40 101 L52 108 M40 101 L40 109" stroke="#c9d3d8" stroke-width="1.6"/>' +
      tiers + ornaments +
      '<polygon points="' + star + '" fill="#ffd34d" stroke="#fff3b8" stroke-width=".6"/>');
  }

  function evergreenWreath(rand) {
    var greens = ['#1d4a2a', '#24603a', '#2e7445', '#3a8a52', '#183d22'];
    var lights = '';
    for (var a = 0; a < 360; a += 30) {
      var ang = (a + 12) * Math.PI / 180;
      var rr = 33 + (a % 60 ? 6 : -6);
      lights += '<circle cx="' + n(50 + rr * Math.cos(ang)) + '" cy="' + n(50 + rr * Math.sin(ang)) + '" r="3.2" fill="url(#wreath-glow)"/>' +
        '<circle cx="' + n(50 + rr * Math.cos(ang)) + '" cy="' + n(50 + rr * Math.sin(ang)) + '" r="1.1" fill="#fff6d8"/>';
    }
    var berries = '';
    [40, 160, 215, 320].forEach(function (a) {
      var ang = a * Math.PI / 180;
      var x = 50 + 36 * Math.cos(ang);
      var y = 50 + 36 * Math.sin(ang);
      berries += '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="2.6" fill="#c41e30"/>' +
        '<circle cx="' + n(x + 3.2) + '" cy="' + n(y + 1.6) + '" r="2.4" fill="#d9283a"/>' +
        '<circle cx="' + n(x + 0.8) + '" cy="' + n(y + 3.6) + '" r="2.2" fill="#a8172a"/>';
    });
    return svg('0 0 100 100', 'corner corner-wreath',
      '<defs><radialGradient id="wreath-glow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="34" fill="none" stroke="#173a20" stroke-width="18"/>' +
      needleRing(50, 50, 34, 0, 360, 8, rand, greens, 7.5) +
      berries + lights +
      '<circle cx="31" cy="33" r="4" fill="#d4a73a"/><circle cx="29.8" cy="31.8" r="1.2" fill="#fff" opacity=".7"/>' +
      '<circle cx="74" cy="44" r="4" fill="#d4a73a"/><circle cx="72.8" cy="42.8" r="1.2" fill="#fff" opacity=".7"/>' +
      bow(50, 83, 1.15, '#c41e30', '#8e1020'));
  }

  function corner(theme, rand) {
    if (theme === 'wasteland') return scrapTree(rand);
    if (theme === 'atomic') return aluminumTree();
    if (theme === 'classic') return evergreenWreath(rand);
    return null;
  }

  /* ---------- Layers behind the signs ---------- */

  function backLayers(theme) {
    var layers = [];
    if (theme === 'none') return layers;
    var back = document.createElement('div');
    back.className = 'decor-back';
    back.setAttribute('aria-hidden', 'true');
    layers.push(back);
    if (theme === 'wasteland') {
      var posters = document.createElement('div');
      posters.className = 'posters';
      posters.setAttribute('aria-hidden', 'true');
      layers.push(posters);
    }
    if (theme === 'wasteland' || theme === 'classic') {
      var snow = document.createElement('div');
      snow.className = 'snow';
      snow.setAttribute('aria-hidden', 'true');
      layers.push(snow);
    }
    var lights = document.createElement('div');
    lights.className = 'lights';
    lights.setAttribute('aria-hidden', 'true');
    layers.push(lights);
    return layers;
  }

  /* ---------- String lights ---------- */

  function bulbMarkup(cfg, x, y, angle, scale, colorIndex, state, delay) {
    var color = cfg.colors[colorIndex];
    var glow = 'url(#rb-glow-' + colorIndex + ')';
    var cls = 'bulb' + (state ? ' ' + state : '');
    var style = delay ? ' style="animation-delay:' + delay + 's"' : '';
    var head = '<g class="' + cls + '"' + style + ' transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(angle) + ') scale(' + n(scale) + ')">';

    if (cfg.bulb === 'fairy') {
      return head + '<circle class="glow" cx="0" cy="0" r=".5" fill="' + glow + '"/>' +
        '<circle cx="0" cy="0" r=".085" fill="#fff6d8"/></g>';
    }
    var dead = state === 'dead';
    var glass = dead ? '#55534d' : color;
    var socket = '<rect x="-.12" y="-.06" width=".24" height=".3" rx=".04" fill="' + (cfg.bulb === 'round' ? '#c9d3d8' : '#262626') + '"/>';
    var halo = dead ? '' : '<circle class="glow" cx="0" cy=".6" r="1.05" fill="' + glow + '"/>';
    var bulb = cfg.bulb === 'round'
      ? '<circle cx="0" cy=".54" r=".3" fill="' + glass + '"/><ellipse cx="-.1" cy=".44" rx=".08" ry=".1" fill="#fff" opacity=".6"/>'
      : '<path d="M-.19 .22 C-.27 .5 -.12 .82 0 .95 C.12 .82 .27 .5 .19 .22 Z" fill="' + glass + '"/>' +
        '<ellipse cx="-.07" cy=".43" rx=".05" ry=".13" fill="#fff" opacity="' + (dead ? '.25' : '.55') + '"/>';
    return head + halo + socket + bulb + '</g>';
  }

  function wireMarkup(cfg, d) {
    if (cfg.wire === 'garland') {
      return '<path d="' + d + '" stroke="#143a22" stroke-width=".62" fill="none" stroke-linecap="round"/>' +
        '<path d="' + d + '" stroke="#24603a" stroke-width=".52" fill="none" stroke-dasharray=".05 .08"/>' +
        '<path d="' + d + '" stroke="#357a48" stroke-width=".38" fill="none" stroke-dasharray=".04 .12" stroke-dashoffset=".05"/>' +
        '<path d="' + d + '" stroke="#4f9a5c" stroke-width=".2" fill="none" stroke-dasharray=".03 .19"/>';
    }
    if (cfg.wire === 'tinsel') {
      return '<path d="' + d + '" stroke="#90a1a9" stroke-width=".46" fill="none" stroke-dasharray=".03 .04" stroke-linecap="round"/>' +
        '<path d="' + d + '" stroke="#eef4f7" stroke-width=".34" fill="none" stroke-dasharray=".02 .06" stroke-dashoffset=".03"/>' +
        '<path d="' + d + '" stroke="#ffffff" stroke-width=".07" fill="none" opacity=".8"/>';
    }
    return '<path d="' + d + '" stroke="#0e0e0e" stroke-width=".07" fill="none"/>';
  }

  function hookMarkup(cfg, x, y, index, rand) {
    if (cfg.wire === 'garland') {
      return bow(n(x), n(y + 0.05), 0.045, '#c41e30', '#8e1020') +
        '<circle cx="' + n(x - 0.35) + '" cy="' + n(y + 0.25) + '" r=".1" fill="#c41e30"/>' +
        '<circle cx="' + n(x + 0.33) + '" cy="' + n(y + 0.28) + '" r=".09" fill="#d9283a"/>';
    }
    if (cfg.wire === 'tinsel') {
      var pts = '';
      for (var i = 0; i < 16; i++) {
        var ang = i * Math.PI / 8;
        var r = i % 2 ? 0.1 : 0.34;
        pts += (i ? ' ' : '') + n(x + r * Math.cos(ang)) + ',' + n(y + r * Math.sin(ang));
      }
      return '<polygon points="' + pts + '" fill="#ffd34d"/>';
    }
    var nail = '<circle cx="' + n(x) + '" cy="' + n(y) + '" r=".09" fill="#6d6760"/>';
    if (index % 3 === 1) {
      nail += '<rect x="' + n(x - 0.45) + '" y="' + n(y - 0.16) + '" width=".9" height=".32" fill="#9b9b95" opacity=".92" transform="rotate(' +
        n((rand() - 0.5) * 30) + ' ' + n(x) + ' ' + n(y) + ')"/>';
    }
    return nail;
  }

  /* Draws the lights to fit the wall at its current size. */
  function drawLights(box, theme, widthPx, fontPx, rand) {
    var cfg = LIGHTS[theme];
    if (!box || !cfg) return;
    var W = widthPx / fontPx;
    var H = box.clientHeight / fontPx || 2.8;
    var swags = Math.max(2, Math.round(W / 14));
    var span = W / swags;
    var sags = [];
    for (var s = 0; s < swags; s++) sags.push(cfg.sag * (0.85 + rand() * 0.25));

    var d = 'M0 ' + cfg.hook;
    for (var k = 0; k < swags; k++) {
      var x0 = k * span;
      d += ' Q' + n(x0 + span / 2) + ' ' + n(cfg.hook + 2 * sags[k]) + ' ' + n(x0 + span) + ' ' + cfg.hook;
    }

    var defs = '<defs>' + cfg.colors.map(function (c, i) {
      return '<radialGradient id="rb-glow-' + i + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".8"/>' +
        '<stop offset=".38" stop-color="' + c + '" stop-opacity=".3"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';
    }).join('') + '</defs>';

    var bulbs = '';
    var flickersLeft = cfg.flicker;
    var count = 0;
    for (var x = cfg.spacing / 2; x < W; x += cfg.spacing) {
      var i = Math.min(swags - 1, Math.floor(x / span));
      var t = (x - i * span) / span;
      var y = cfg.hook + sags[i] * 4 * t * (1 - t);
      var slope = sags[i] * 4 * (1 - 2 * t) / span;
      var angle = Math.atan(slope) * 180 / Math.PI + (rand() - 0.5) * 2 * cfg.jitter;
      var scale = cfg.scale[0] + rand() * (cfg.scale[1] - cfg.scale[0]);
      var palette = cfg.rad ? cfg.colors.length - 1 : cfg.colors.length; // the last color is kept for glowing green bulbs
      var colorIndex = palette > 1 ? count % palette : 0;
      if (palette > 2 && rand() < 0.35) colorIndex = Math.floor(rand() * palette);
      var state = '';
      var delay = 0;
      if (cfg.rad && rand() < cfg.rad) { colorIndex = cfg.colors.length - 1; state = 'rad'; delay = -n(rand() * 5); }
      else if (cfg.dead && rand() < cfg.dead) state = 'dead';
      else if (flickersLeft > 0 && rand() < 0.12) { state = 'flicker'; flickersLeft--; delay = -n(rand() * 7); }
      if (cfg.bulb === 'fairy') {
        y += (count % 2 ? 0.16 : -0.14);
        state = 'twinkle';
        delay = -n(rand() * 4);
      }
      bulbs += bulbMarkup(cfg, x, y, angle, scale, colorIndex, state, delay);
      count++;
    }

    var trinkets = '';
    if (cfg.trinketEvery) {
      var turn = 0;
      for (var tx = cfg.spacing * 1.5; tx < W - 0.5; tx += cfg.spacing * cfg.trinketEvery) {
        var ti = Math.min(swags - 1, Math.floor(tx / span));
        var tt = (tx - ti * span) / span;
        var ty = cfg.hook + sags[ti] * 4 * tt * (1 - tt);
        trinkets += trinket(tx, ty, TRINKETS[turn++ % TRINKETS.length], rand, 2.3);
      }
    }

    var hooks = '';
    for (var h = 0; h <= swags; h++) hooks += hookMarkup(cfg, h * span, cfg.hook, h, rand);

    box.innerHTML = '<svg viewBox="0 0 ' + n(W) + ' ' + n(H) + '" preserveAspectRatio="none" aria-hidden="true">' +
      defs.replace('</defs>', radGradient() + '</defs>') + wireMarkup(cfg, d) + trinkets + bulbs + hooks + '</svg>';
  }

  /* ---------- Faded pre-war holiday ads pasted on the wall ---------- */

  var TREFOIL = '<circle cx="0" cy="0" r="1.2" fill="currentColor"/>' +
    [0, 120, 240].map(function (a) {
      return '<path transform="rotate(' + a + ')" d="M0 0 L-2.6 -4.5 A5.2 5.2 0 0 1 2.6 -4.5 Z" fill="currentColor"/>';
    }).join('');

  var POSTERS = [
    {
      cls: 'p-shelter',
      html: '<div class="p-band">Santa\'s coming!</div>' +
        '<div class="p-body"><svg viewBox="-7 -7 14 14" class="p-mark" aria-hidden="true">' +
          '<circle r="6.6" fill="#e9d9b4"/><circle r="6.6" fill="none" stroke="currentColor" stroke-width=".7"/>' +
          '<g transform="scale(.95)">' + TREFOIL + '</g></svg>' +
        '<div class="p-text">Is your shelter stocked for the holidays?</div></div>' +
        '<div class="p-foot">Holiday Civil Defense Committee</div>'
    },
    {
      cls: 'p-watch',
      html: '<div class="p-script">Give Dad the</div><div class="p-big">Glow</div><div class="p-script">he deserves!</div>' +
        '<svg viewBox="-10 -10 20 20" class="p-mark" aria-hidden="true"><circle r="8.6" fill="#2a2f2a"/>' +
          '<circle r="7.6" fill="#13261a"/><g stroke="#b7ff7a" stroke-width="1.1" stroke-linecap="round">' +
          '<path d="M0 -6 v1.6 M6 0 h-1.6 M0 6 v-1.6 M-6 0 h1.6"/><path d="M0 0 L3 -3.4 M0 0 L-1.6 2.4"/></g></svg>' +
        '<div class="p-foot">Radiant wristwatches · glows all night, all year</div>'
    },
    {
      cls: 'p-cake',
      html: '<div class="p-burst"><svg viewBox="-10 -10 20 20" aria-hidden="true">' + (function () {
          var pts = '';
          for (var i = 0; i < 24; i++) {
            var a = Math.PI * i / 12;
            var r = i % 2 ? 4 : 9.6;
            pts += (i ? ' ' : '') + n(r * Math.cos(a)) + ',' + n(r * Math.sin(a));
          }
          return '<polygon points="' + pts + '" fill="#e0a83a"/>';
        })() + '</svg><span>New!</span></div>' +
        '<div class="p-script">Atomic Age</div><div class="p-big">Fruitcake</div>' +
        '<div class="p-text">Keeps 1,000 years!</div><div class="p-foot">Season\'s Greetings</div>'
    }
  ];

  /* Hangs posters in the biggest gaps between signs. Call after the signs are laid out. */
  function placePosters(wall, theme, fontPx, rand) {
    var layer = wall.querySelector('.posters');
    if (!layer) return;
    layer.textContent = '';
    var wallRect = wall.getBoundingClientRect();
    var gaps = [];
    Array.prototype.forEach.call(wall.querySelectorAll('.menu .col'), function (col) {
      var colRect = col.getBoundingClientRect();
      var y = colRect.top;
      Array.prototype.forEach.call(col.children, function (card) {
        var r = card.getBoundingClientRect();
        gaps.push({ col: colRect, top: y, bottom: r.top });
        y = r.bottom;
      });
      gaps.push({ col: colRect, top: y, bottom: colRect.bottom });
    });
    gaps = gaps.filter(function (g) { return g.bottom - g.top > fontPx * 3; })
      .sort(function (a, b) { return (b.bottom - b.top) - (a.bottom - a.top); })
      .slice(0, POSTERS.length);

    var order = POSTERS.slice();
    for (var i = order.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
    }

    gaps.forEach(function (gap, k) {
      var poster = order[k];
      var width = Math.min(gap.col.width * 0.74, fontPx * 11);
      var height = width * 1.3;
      var cx = gap.col.left + gap.col.width / 2 + (rand() - 0.5) * gap.col.width * 0.24 - wallRect.left;
      // Centered in the gap, tucked behind the signs around it, but not hanging off the bottom of the board.
      var cy = (gap.top + gap.bottom) / 2;
      cy = Math.min(cy, gap.col.bottom + fontPx * 0.4 - height / 2);
      cy = Math.max(cy, gap.col.top - fontPx * 1.5 + height / 2) - wallRect.top;
      var node = document.createElement('div');
      node.className = 'poster ' + poster.cls;
      node.innerHTML = poster.html;
      node.style.width = width + 'px';
      node.style.height = height + 'px';
      node.style.left = (cx - width / 2) + 'px';
      node.style.top = (cy - height / 2) + 'px';
      node.style.fontSize = (width / 10) + 'px';
      node.style.transform = 'rotate(' + n((rand() - 0.5) * 7) + 'deg)';
      layer.appendChild(node);
    });
  }

  window.RayBarThemes = {
    tileDeck: function (theme) { return TILE_DECKS[theme] || TILE_DECKS.none; },
    loadFonts: loadFonts,
    santaHat: santaHat,
    priceIcon: priceIcon,
    corner: corner,
    backLayers: backLayers,
    drawLights: drawLights,
    tileFor: tileFor,
    signDecor: signDecor,
    placePosters: placePosters
  };
})();
