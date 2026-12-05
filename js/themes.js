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
    atomic: 'Yellowtail',
    classic: 'Mountains+of+Christmas:wght@400;700'
  };

  /* String lights across the top of the wall. Sizes are in em. */
  var LIGHTS = {
    wasteland: {
      hook: 0.32, sag: 1.5, spacing: 1.9, bulb: 'c9', wire: 'wire', jitter: 16, scale: [1.1, 1.45],
      colors: ['#ff3b2f', '#39e66b', '#ffb22e', '#4aa8ff'], dead: 0.13, flicker: 2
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

  /* ---------- Corner decorations (left of the bar name) ---------- */

  function tireWreath(rand) {
    var tread = '';
    for (var a = 0; a < 360; a += 10) {
      var r1 = a * Math.PI / 180;
      var r2 = (a + 5) * Math.PI / 180;
      tread += '<path d="M' + n(50 + 40 * Math.cos(r1)) + ' ' + n(50 + 40 * Math.sin(r1)) +
        ' L' + n(50 + 45 * Math.cos(r1 + 0.03)) + ' ' + n(50 + 45 * Math.sin(r1 + 0.03)) +
        ' L' + n(50 + 45 * Math.cos(r2)) + ' ' + n(50 + 45 * Math.sin(r2)) +
        ' L' + n(50 + 40 * Math.cos(r2 + 0.03)) + ' ' + n(50 + 40 * Math.sin(r2 + 0.03)) + ' Z" fill="#141414"/>';
    }
    var greens = ['#24502c', '#2f6337', '#3b7442', '#1d4325'];
    return svg('0 0 100 100', 'corner corner-tire',
      '<circle cx="50" cy="50" r="33" fill="none" stroke="#1c1c1c" stroke-width="20"/>' + tread +
      '<circle cx="50" cy="50" r="33" fill="none" stroke="#2b2b2b" stroke-width="12"/>' +
      '<circle cx="50" cy="50" r="23.5" fill="none" stroke="#3a3a3a" stroke-width="1.6"/>' +
      '<circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="1"/>' +
      '<path d="M18 36 A36 36 0 0 1 70 17" fill="none" stroke="#e5e7e2" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M22 31 A33 33 0 0 1 64 18" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      needleRing(50, 50, 33, 95, 265, 9, rand, greens, 6) +
      '<circle cx="24" cy="62" r="2.6" fill="#c8231a"/><circle cx="27" cy="66" r="2.2" fill="#e2392c"/>' +
      '<circle cx="40" cy="80" r="2.4" fill="#c8231a"/><circle cx="20" cy="50" r="2.2" fill="#e2392c"/>' +
      '<g transform="translate(60 84) rotate(12)"><circle r="6" fill="#c9a227"/>' +
        '<circle r="4.3" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1"/></g>' +
      '<path d="M60 78 L57 70" stroke="#777" stroke-width=".8"/>' +
      bow(50, 84, 1.05, '#c8231a', '#8e150f'));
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
    if (theme === 'wasteland') return tireWreath(rand);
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
      var colorIndex = cfg.colors.length > 1 ? count % cfg.colors.length : 0;
      if (cfg.colors.length > 2 && rand() < 0.35) colorIndex = Math.floor(rand() * cfg.colors.length);
      var state = '';
      var delay = 0;
      if (cfg.dead && rand() < cfg.dead) state = 'dead';
      else if (flickersLeft > 0 && rand() < 0.12) { state = 'flicker'; flickersLeft--; delay = -n(rand() * 7); }
      if (cfg.bulb === 'fairy') {
        y += (count % 2 ? 0.16 : -0.14);
        state = 'twinkle';
        delay = -n(rand() * 4);
      }
      bulbs += bulbMarkup(cfg, x, y, angle, scale, colorIndex, state, delay);
      count++;
    }

    var hooks = '';
    for (var h = 0; h <= swags; h++) hooks += hookMarkup(cfg, h * span, cfg.hook, h, rand);

    box.innerHTML = '<svg viewBox="0 0 ' + n(W) + ' ' + n(H) + '" preserveAspectRatio="none" aria-hidden="true">' +
      defs + wireMarkup(cfg, d) + bulbs + hooks + '</svg>';
  }

  window.RayBarThemes = {
    tileDeck: function (theme) { return TILE_DECKS[theme] || TILE_DECKS.none; },
    loadFonts: loadFonts,
    santaHat: santaHat,
    priceIcon: priceIcon,
    corner: corner,
    backLayers: backLayers,
    drawLights: drawLights
  };
})();
