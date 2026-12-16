// Pairlight Atelier — scene painters.
// Every painter draws one 600 x 574 panel. Called with twin=false it paints
// the original; with twin=true it paints the same scene with that scene's
// listed differences applied. Texture grain comes from a seeded generator
// reset on each call, so the two panels match everywhere else.
(function () {
  'use strict';
  var PL = (window.PL = window.PL || {});

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circ(ctx, x, y, r, fill) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function ell(ctx, x, y, rx, ry, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function poly(ctx, pts, fill) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function line(ctx, x1, y1, x2, y2, stroke, width) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = stroke; ctx.lineWidth = width || 2;
    ctx.lineCap = 'round'; ctx.stroke();
  }
  function grad(ctx, y0, y1, stops) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function grain(ctx, seed, n, color, alpha) {
    var rng = PL.seededRandom(seed);
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    for (var i = 0; i < n; i++) ctx.fillRect(rng() * 600, rng() * 574, 2, 2);
    ctx.restore();
  }
  function cloud(ctx, x, y, s, fill) {
    ell(ctx, x, y, 44 * s, 16 * s, fill);
    ell(ctx, x - 30 * s, y + 5 * s, 30 * s, 12 * s, fill);
    ell(ctx, x + 32 * s, y + 5 * s, 32 * s, 13 * s, fill);
    ell(ctx, x + 2 * s, y - 10 * s, 28 * s, 14 * s, fill);
  }
  function gull(ctx, x, y, s, stroke) {
    ctx.beginPath();
    ctx.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = stroke; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
    ctx.stroke();
  }
  function star4(ctx, x, y, r, fill) {
    poly(ctx, [[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y],
      [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22],
      [x - r, y], [x - r * 0.22, y - r * 0.22]], fill);
  }
  function pineTree(ctx, x, baseY, h, dark, light) {
    ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 4, baseY - 14, 8, 14);
    for (var i = 0; i < 3; i++) {
      var w = (h * 0.34) * (1 - i * 0.24);
      var yTop = baseY - h + i * h * 0.24;
      poly(ctx, [[x - w, yTop + h * 0.34], [x + w, yTop + h * 0.34], [x, yTop]],
        i % 2 ? light : dark);
    }
  }
  function sittingCat(ctx, x, y, s, fill) {
    ell(ctx, x, y, 20 * s, 15 * s, fill);
    circ(ctx, x + 13 * s, y - 15 * s, 11 * s, fill);
    poly(ctx, [[x + 4 * s, y - 23 * s], [x + 8 * s, y - 33 * s], [x + 13 * s, y - 24 * s]], fill);
    poly(ctx, [[x + 15 * s, y - 24 * s], [x + 21 * s, y - 33 * s], [x + 23 * s, y - 22 * s]], fill);
    ctx.beginPath();
    ctx.arc(x - 18 * s, y + 2 * s, 13 * s, Math.PI * 0.4, Math.PI * 1.5);
    ctx.strokeStyle = fill; ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; ctx.stroke();
    circ(ctx, x + 17 * s, y - 16 * s, 1.8 * s, '#f7e8b0');
  }

  // ---------------------------------------------------------------- Harbor
  function paintHarborDawn(ctx, twin) {
    ctx.fillStyle = grad(ctx, 0, 574, [[0, '#7fc4dd'], [0.45, '#cfe8dd'], [0.62, '#f9dcb0'], [1, '#f3c98b']]);
    ctx.fillRect(0, 0, 600, 574);
    // Sun with rays (difference: colour)
    ctx.save();
    ctx.strokeStyle = twin ? '#ef7d6b' : '#f0a832'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(104 + Math.cos(a) * 44, 92 + Math.sin(a) * 44);
      ctx.lineTo(104 + Math.cos(a) * 58, 92 + Math.sin(a) * 58);
      ctx.stroke();
    }
    ctx.restore();
    circ(ctx, 104, 92, 36, twin ? '#ef7d6b' : '#f6b93b');
    circ(ctx, 104, 92, 29, twin ? '#f49a86' : '#ffd166');
    cloud(ctx, 330, 70, 0.9, 'rgba(255,252,244,0.9)');
    cloud(ctx, 520, 150, 0.65, 'rgba(255,252,244,0.75)');
    cloud(ctx, 190, 180, 0.55, 'rgba(255,252,244,0.7)');
    // Gulls (difference: the middle one)
    gull(ctx, 176, 112, 1, '#33566b');
    if (!twin) gull(ctx, 228, 132, 1.15, '#33566b');
    gull(ctx, 282, 104, 0.85, '#33566b');
    gull(ctx, 392, 140, 0.7, '#4a7186');
    // Distant headland and sea
    poly(ctx, [[0, 330], [150, 288], [300, 322], [600, 300], [600, 380], [0, 380]], '#7ba7a0');
    ctx.fillStyle = grad(ctx, 356, 574, [[0, '#3f8ea6'], [1, '#256b84']]);
    ctx.fillRect(0, 356, 600, 218);
    var rng = PL.seededRandom(4101);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (var w = 0; w < 46; w++) {
      var wx = 14 + rng() * 572, wy = 372 + rng() * 150, wl = 12 + rng() * 26;
      ctx.beginPath(); ctx.arc(wx, wy, wl / 2, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
    ell(ctx, 104, 392, 52, 7, 'rgba(255,209,102,0.45)');
    ell(ctx, 104, 420, 38, 6, 'rgba(255,209,102,0.35)');
    ell(ctx, 104, 450, 26, 5, 'rgba(255,209,102,0.28)');
    // Cottages on the shore (difference: one lit window)
    function cottage(x, y, wall, roof) {
      ctx.fillStyle = wall; ctx.fillRect(x, y, 86, 66);
      poly(ctx, [[x - 8, y], [x + 94, y], [x + 43, y - 38]], roof);
      ctx.fillStyle = '#6b4a35'; ctx.fillRect(x + 34, y + 30, 18, 36);
    }
    cottage(28, 296, '#fdf3df', '#c65b4a');
    cottage(126, 310, '#f6e3c2', '#8a5a44');
    ctx.fillStyle = twin ? '#3d4a55' : '#ffd166';
    ctx.fillRect(36, 310, 24, 24);
    ctx.strokeStyle = '#6b4a35'; ctx.lineWidth = 3; ctx.strokeRect(36, 310, 24, 24);
    line(ctx, 48, 310, 48, 334, '#6b4a35', 2);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(150, 326, 18, 18);
    ctx.strokeStyle = '#6b4a35'; ctx.strokeRect(150, 326, 18, 18);
    // Shore strip, grass tufts and a distant boat
    poly(ctx, [[0, 362], [230, 362], [262, 384], [0, 388]], '#e8d3a2');
    ctx.strokeStyle = '#7ba05b'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    [18, 58, 118, 176, 214].forEach(function (gx) {
      ctx.beginPath();
      ctx.moveTo(gx, 366); ctx.lineTo(gx - 5, 352);
      ctx.moveTo(gx + 4, 366); ctx.lineTo(gx + 4, 350);
      ctx.moveTo(gx + 8, 366); ctx.lineTo(gx + 13, 354);
      ctx.stroke();
    });
    poly(ctx, [[386, 372], [386, 336], [408, 372]], 'rgba(255,246,224,0.9)');
    poly(ctx, [[382, 372], [382, 344], [366, 372]], 'rgba(243,226,184,0.9)');
    poly(ctx, [[360, 376], [414, 376], [402, 388], [370, 388]], '#7c4a3a');
    // Sailboat (difference: sail colour)
    line(ctx, 292, 252, 292, 392, '#5a4030', 5);
    poly(ctx, [[300, 262], [300, 368], [362, 368]], twin ? '#8fd6b4' : '#fff6e0');
    poly(ctx, [[284, 276], [284, 368], [232, 368]], twin ? '#6fc49a' : '#f3e2b8');
    ctx.strokeStyle = 'rgba(90,64,48,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(300, 262); ctx.lineTo(362, 368); ctx.lineTo(300, 368); ctx.closePath(); ctx.stroke();
    poly(ctx, [[228, 380], [372, 380], [342, 414], [254, 414]], '#a8503c');
    ctx.fillStyle = '#7c3a2c'; ctx.fillRect(228, 380, 144, 8);
    circ(ctx, 292, 396, 7, '#fdf3df'); circ(ctx, 322, 396, 7, '#fdf3df');
    ell(ctx, 300, 428, 78, 8, 'rgba(255,255,255,0.35)');
    // Lighthouse (differences: stripe colour, pennant colour)
    poly(ctx, [[404, 430], [556, 430], [528, 384], [432, 384]], '#5d6d7a');
    poly(ctx, [[430, 402], [500, 384], [540, 416], [470, 430]], '#6e8090');
    poly(ctx, [[446, 388], [510, 388], [500, 150], [456, 150]], '#fdf8ec');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(446, 388); ctx.lineTo(510, 388); ctx.lineTo(500, 150); ctx.lineTo(456, 150);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = twin ? '#2a9d8f' : '#d1495b';
    ctx.fillRect(440, 208, 80, 52);
    ctx.fillStyle = '#d1495b';
    ctx.fillRect(440, 306, 80, 48);
    ctx.restore();
    ctx.fillStyle = '#33424f'; ctx.fillRect(452, 120, 52, 32);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(462, 126, 32, 20);
    poly(ctx, [[446, 122], [510, 122], [478, 92]], '#33424f');
    line(ctx, 478, 92, 478, 66, '#33424f', 3.4);
    poly(ctx, [[478, 66], [478, 86], [512, 76]], twin ? '#7b5ea7' : '#d1495b');
    ctx.fillStyle = '#33424f'; rr(ctx, 466, 338, 24, 50, 10); ctx.fill();
    circ(ctx, 478, 282, 9, '#ffd166');
    ctx.strokeStyle = '#33424f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(478, 282, 9, 0, Math.PI * 2); ctx.stroke();
    // Dock, crates, barrels (difference: crate count)
    ctx.fillStyle = '#8a6248'; ctx.fillRect(0, 470, 330, 104);
    ctx.strokeStyle = 'rgba(70,45,28,0.6)'; ctx.lineWidth = 3;
    for (var p = 0; p < 7; p++) line(ctx, 0, 486 + p * 15, 330, 486 + p * 15, 'rgba(70,45,28,0.5)', 2.4);
    for (var q = 0; q < 5; q++) ctx.fillStyle = '#6e4c34', ctx.fillRect(18 + q * 74, 458, 12, 40);
    function crate(x, y, s) {
      ctx.fillStyle = '#c99a63'; ctx.fillRect(x, y, s, s);
      ctx.strokeStyle = '#8a6248'; ctx.lineWidth = 3; ctx.strokeRect(x, y, s, s);
      line(ctx, x, y, x + s, y + s, 'rgba(138,98,72,0.7)', 2.4);
      line(ctx, x + s, y, x, y + s, 'rgba(138,98,72,0.7)', 2.4);
    }
    crate(52, 478, 52); crate(108, 478, 52);
    if (!twin) crate(80, 428, 50);
    ell(ctx, 212, 500, 24, 30, '#a9714b');
    ctx.strokeStyle = '#6e4c34'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(212, 500, 24, 30, 0, 0, Math.PI * 2); ctx.stroke();
    line(ctx, 189, 486, 235, 486, '#6e4c34', 3); line(ctx, 189, 514, 235, 514, '#6e4c34', 3);
    ctx.beginPath(); ctx.arc(282, 512, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#d9c29a'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(282, 512, 14, 0, Math.PI * 2); ctx.stroke();
    // Buoy
    poly(ctx, [[520, 486], [548, 486], [540, 448], [528, 448]], '#d1495b');
    ctx.fillStyle = '#fdf8ec'; ctx.fillRect(524, 464, 20, 9);
    ell(ctx, 534, 492, 30, 6, 'rgba(255,255,255,0.4)');
    grain(ctx, 77, 260, '#ffffff', 0.05);
  }

  // ---------------------------------------------------------------- Market
  function paintNightMarket(ctx, twin) {
    ctx.fillStyle = grad(ctx, 0, 574, [[0, '#1d1b3e'], [0.55, '#33255c'], [1, '#4a2c5a']]);
    ctx.fillRect(0, 0, 600, 574);
    var rng = PL.seededRandom(9021);
    for (var s = 0; s < 90; s++) {
      circ(ctx, rng() * 600, rng() * 240, rng() * 1.7 + 0.6, 'rgba(255,244,214,0.85)');
    }
    // Moon (difference: which way the crescent faces)
    circ(ctx, 512, 76, 30, '#f7e8b0');
    circ(ctx, twin ? 496 : 528, 68, 26, '#241f47');
    // String lights (difference: one bulb out)
    function stringLights(y0, sag, seed) {
      var r = PL.seededRandom(seed);
      ctx.beginPath(); ctx.moveTo(-6, y0);
      ctx.quadraticCurveTo(300, y0 + sag * 2, 606, y0 - 8);
      ctx.strokeStyle = 'rgba(20,14,36,0.9)'; ctx.lineWidth = 2.6; ctx.stroke();
      var cols = ['#ffd166', '#ef7d6b', '#8fd6b4', '#f4a9c0', '#9ec9eb'];
      for (var i = 0; i <= 14; i++) {
        var t = i / 14;
        var x = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * 300 + t * t * 606;
        var y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 8);
        var isDiffBulb = Math.abs(x - 438) < 24 && y0 < 80;
        line(ctx, x, y, x, y + 9, '#14102a', 2.4);
        if (isDiffBulb && twin) {
          circ(ctx, x, y + 16, 6, '#3a3554');
        } else {
          circ(ctx, x, y + 16, 7, cols[Math.floor(r() * cols.length)]);
          circ(ctx, x, y + 16, 12, 'rgba(255,209,102,0.16)');
        }
      }
    }
    stringLights(46, 34, 515);
    stringLights(118, 26, 616);
    // Hanging sign (difference: the words)
    line(ctx, 238, 84, 238, 102, '#14102a', 3); line(ctx, 362, 84, 362, 102, '#14102a', 3);
    ctx.fillStyle = '#5a3a5e'; rr(ctx, 206, 100, 188, 58, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; rr(ctx, 206, 100, 188, 58, 10); ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(twin ? 'PIE SHOP' : 'TEA HOUSE', 300, 130);
    // Stalls
    function stall(x, awningA, awningB, counter) {
      ctx.fillStyle = '#3a2a4a'; ctx.fillRect(x, 268, 168, 150);
      for (var i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? awningB : awningA;
        poly(ctx, [[x - 8 + i * 31, 268], [x + 23 + i * 31, 268],
          [x + 16 + i * 31, 222], [x - 1 + i * 31, 222]], ctx.fillStyle);
      }
      // Back shelves of bottles and parcels inside the stall
      var shelfCols = ['#8fd6b4', '#f4a9c0', '#9ec9eb', '#ffd166', '#ef7d6b'];
      [316, 362].forEach(function (shelfY, row) {
        ctx.fillStyle = 'rgba(20,14,38,0.55)';
        ctx.fillRect(x + 14, shelfY + 22, 140, 6);
        for (var bi = 0; bi < 6; bi++) {
          var bx = x + 24 + bi * 23;
          ctx.fillStyle = shelfCols[(bi + row * 2) % shelfCols.length];
          rr(ctx, bx, shelfY - 2, 13, 24, 4); ctx.fill();
          ctx.fillRect(bx + 4, shelfY - 9, 5, 8);
          ell(ctx, bx + 4, shelfY + 6, 2.6, 6, 'rgba(255,255,255,0.45)');
        }
      });
      ctx.fillStyle = counter; ctx.fillRect(x - 4, 408, 176, 112);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x - 4, 408, 176, 12);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3;
      ctx.strokeRect(x + 16, 436, 62, 62);
      ctx.strokeRect(x + 92, 436, 62, 62);
      line(ctx, x + 8, 268, x + 8, 408, '#2a1e38', 6);
      line(ctx, x + 160, 268, x + 160, 408, '#2a1e38', 6);
    }
    stall(34, '#d1495b', '#fdf3df', '#6e4c5a');
    stall(216, twin ? '#2a9d8f' : '#d1495b', '#fdf3df', '#5a4a6e');
    stall(398, '#e9a13b', '#fdf3df', '#6e4c5a');
    // Lanterns (difference: left lantern colour)
    function lantern(x, y, fill) {
      line(ctx, x, y - 34, x, y - 18, '#14102a', 2.6);
      ell(ctx, x, y, 17, 21, fill);
      ctx.strokeStyle = 'rgba(90,40,40,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, y, 9, 21, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - 8, y - 24, 16, 6); ctx.fillRect(x - 8, y + 18, 16, 6);
      circ(ctx, x, y, 30, 'rgba(255,190,90,0.14)');
    }
    lantern(96, 196, twin ? '#ef7d9b' : '#ffb84d');
    lantern(500, 196, '#ffb84d');
    lantern(300, 196, '#ef7d6b');
    lantern(168, 300, '#8fd6b4');
    lantern(432, 300, '#f4a9c0');
    // Goods: jars (difference: count), bowls, bread, bottles
    var jarCols = ['#e9a13b', '#d1495b', '#8fd6b4', '#9ec9eb'];
    for (var j = 0; j < 4; j++) {
      if (twin && j === 2) continue;
      var jx = 66 + j * 44;
      ctx.fillStyle = jarCols[j]; rr(ctx, jx, 376, 30, 34, 7); ctx.fill();
      ctx.fillStyle = '#5a4030'; ctx.fillRect(jx + 4, 368, 22, 9);
      ell(ctx, jx + 10, 388, 5, 9, 'rgba(255,255,255,0.4)');
    }
    for (var b = 0; b < 3; b++) {
      ell(ctx, 258 + b * 44, 396, 19, 9, '#fdf3df');
      ell(ctx, 258 + b * 44, 390, 15, 7, ['#e9a13b', '#8fd6b4', '#d1495b'][b]);
    }
    for (var br = 0; br < 3; br++) ell(ctx, 440 + br * 38, 398, 17, 10, '#d9a05b');
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    [258, 302, 346].forEach(function (sx) {
      ctx.beginPath();
      ctx.moveTo(sx, 374);
      ctx.bezierCurveTo(sx - 7, 360, sx + 7, 352, sx, 338);
      ctx.stroke();
    });
    // Parasol over the right stall (difference: colour)
    line(ctx, 486, 318, 486, 430, '#3a2a2a', 4);
    for (var seg = 0; seg < 5; seg++) {
      var a0 = Math.PI + (seg / 5) * Math.PI, a1 = Math.PI + ((seg + 1) / 5) * Math.PI;
      ctx.beginPath(); ctx.moveTo(486, 318);
      ctx.arc(486, 318, 62, a0, a1); ctx.closePath();
      ctx.fillStyle = seg % 2 ? '#fdf3df' : (twin ? '#7b5ea7' : '#2a9d8f');
      ctx.fill();
    }
    circ(ctx, 486, 252, 5, '#ffd166');
    // Ground, crates, cat (difference: cat present or not)
    ctx.fillStyle = '#2c2144'; ctx.fillRect(0, 520, 600, 54);
    ctx.fillStyle = '#c99a63'; ctx.fillRect(428, 492, 84, 34);
    ctx.strokeStyle = '#8a6248'; ctx.lineWidth = 3; ctx.strokeRect(428, 492, 84, 34);
    line(ctx, 428, 492, 512, 526, 'rgba(138,98,72,0.7)', 2.4);
    if (!twin) sittingCat(ctx, 470, 478, 1.05, '#241f38');
    ctx.fillStyle = '#8a6248'; ctx.fillRect(56, 528, 64, 30); ctx.fillRect(248, 532, 54, 26);
    ell(ctx, 300, 548, 210, 12, 'rgba(255,190,90,0.10)');
    grain(ctx, 88, 220, '#ffffff', 0.04);
  }

  // ------------------------------------------------------------ Greenhouse
  function paintGreenhouse(ctx, twin) {
    ctx.fillStyle = grad(ctx, 0, 574, [[0, '#dff2e2'], [0.6, '#bfe3c8'], [1, '#9ccfa8']]);
    ctx.fillRect(0, 0, 600, 574);
    // Glass panes (difference: one amber pane)
    if (twin) { ctx.fillStyle = 'rgba(249,199,79,0.55)'; ctx.fillRect(450, 96, 96, 108); }
    ctx.strokeStyle = 'rgba(70,110,86,0.55)'; ctx.lineWidth = 4;
    for (var vx = 0; vx <= 600; vx += 100) line(ctx, vx, 0, vx, 470, 'rgba(70,110,86,0.5)', 4);
    for (var hy = 0; hy <= 470; hy += 94) line(ctx, 0, hy, 600, hy, 'rgba(70,110,86,0.45)', 4);
    ctx.beginPath(); ctx.arc(300, 470, 300, Math.PI, Math.PI * 2);
    ctx.strokeStyle = 'rgba(70,110,86,0.7)'; ctx.lineWidth = 7; ctx.stroke();
    poly(ctx, [[60, 0], [210, 0], [90, 470], [0, 470], [0, 120]], 'rgba(255,255,240,0.16)');
    poly(ctx, [[330, 0], [410, 0], [300, 470], [240, 470]], 'rgba(255,255,240,0.12)');
    // Clock (difference: the hour)
    circ(ctx, 300, 104, 34, '#fdf8ec');
    ctx.strokeStyle = '#4a6b54'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(300, 104, 34, 0, Math.PI * 2); ctx.stroke();
    for (var t = 0; t < 12; t++) {
      var ta = (t / 12) * Math.PI * 2;
      line(ctx, 300 + Math.cos(ta) * 27, 104 + Math.sin(ta) * 27,
        300 + Math.cos(ta) * 31, 104 + Math.sin(ta) * 31, '#4a6b54', 2.4);
    }
    var hourA = ((twin ? 9 : 10) / 12) * Math.PI * 2 - Math.PI / 2;
    var minA = (10 / 60) * Math.PI * 2 - Math.PI / 2;
    line(ctx, 300, 104, 300 + Math.cos(hourA) * 17, 104 + Math.sin(hourA) * 17, '#33473a', 4.4);
    line(ctx, 300, 104, 300 + Math.cos(minA) * 25, 104 + Math.sin(minA) * 25, '#33473a', 3.2);
    circ(ctx, 300, 104, 4, '#c65b4a');
    // Hanging pots (difference: the left-of-centre one)
    function hangingPot(x, y) {
      line(ctx, x, 0, x, y - 16, '#6b8a72', 2.6);
      poly(ctx, [[x - 24, y], [x + 24, y], [x + 16, y + 30], [x - 16, y + 30]], '#c97b5a');
      ctx.fillStyle = '#a85f42'; ctx.fillRect(x - 26, y - 8, 52, 10);
      var r = PL.seededRandom(x * 7 + 3);
      for (var lf = 0; lf < 9; lf++) {
        var lx = x - 26 + r() * 52, ly = y - 14 - r() * 20;
        ell(ctx, lx, ly, 11, 6, lf % 2 ? '#4e9a5f' : '#67b877');
      }
      ctx.strokeStyle = '#4e9a5f'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(x - 20, y + 8);
      ctx.quadraticCurveTo(x - 30, y + 44, x - 22, y + 66); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 20, y + 8);
      ctx.quadraticCurveTo(x + 30, y + 40, x + 24, y + 58); ctx.stroke();
    }
    hangingPot(84, 132);
    if (!twin) hangingPot(168, 150);
    else line(ctx, 168, 0, 168, 128, '#6b8a72', 2.6), circ(ctx, 168, 134, 5, '#6b8a72');
    hangingPot(428, 128);
    hangingPot(524, 176);
    // Butterfly (difference: present or not)
    if (!twin) {
      ell(ctx, 424, 186, 15, 10, '#f4a9c0');
      ell(ctx, 448, 186, 15, 10, '#f4a9c0');
      ell(ctx, 426, 204, 11, 8, '#e985a8');
      ell(ctx, 446, 204, 11, 8, '#e985a8');
      ell(ctx, 436, 196, 4, 13, '#5a4030');
      circ(ctx, 424, 184, 3.4, '#fdf8ec'); circ(ctx, 448, 184, 3.4, '#fdf8ec');
    }
    // Shelves of small pots
    function shelf(y, seed) {
      ctx.fillStyle = '#8a6248'; ctx.fillRect(28, y, 544, 10);
      var r = PL.seededRandom(seed);
      var cols = ['#c97b5a', '#7ba7a0', '#e9c46a', '#a8c686', '#d98cb3'];
      for (var i = 0; i < 11; i++) {
        var px = 52 + i * 50 + r() * 8;
        poly(ctx, [[px - 13, y - 24], [px + 13, y - 24], [px + 9, y], [px - 9, y]], cols[i % cols.length]);
        for (var lf = 0; lf < 5; lf++) {
          ell(ctx, px - 10 + r() * 20, y - 32 - r() * 14, 8, 4.6, lf % 2 ? '#4e9a5f' : '#7cc48a');
        }
        if (r() > 0.55) circ(ctx, px + 4, y - 44, 5, ['#ef7d9b', '#f9c74f', '#c39bd3'][i % 3]);
      }
    }
    shelf(300, 331);
    // Big bloom (difference: petal colour) and its plant
    ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(138, 470); ctx.quadraticCurveTo(126, 430, 138, 404); ctx.stroke();
    ell(ctx, 112, 440, 22, 10, '#4e9a5f'); ell(ctx, 164, 448, 22, 10, '#67b877');
    for (var pt = 0; pt < 8; pt++) {
      var pa = (pt / 8) * Math.PI * 2;
      ell(ctx, 138 + Math.cos(pa) * 24, 386 + Math.sin(pa) * 24, 17, 12,
        twin ? '#9b7ed9' : '#ef7d9b');
    }
    circ(ctx, 138, 386, 15, '#f9c74f');
    circ(ctx, 133, 382, 2.6, '#c98a2a'); circ(ctx, 143, 390, 2.6, '#c98a2a'); circ(ctx, 140, 380, 2.2, '#c98a2a');
    // Blossom bush with bee (difference: the bee)
    var brng = PL.seededRandom(777);
    for (var bl = 0; bl < 26; bl++) {
      ell(ctx, 300 + brng() * 130, 330 + brng() * 70, 15, 9, bl % 2 ? '#4e9a5f' : '#67b877');
    }
    for (var bf = 0; bf < 12; bf++) {
      circ(ctx, 306 + brng() * 118, 336 + brng() * 58, 6,
        ['#f4a9c0', '#fdf8ec', '#f9c74f'][bf % 3]);
    }
    if (!twin) {
      ell(ctx, 356, 312, 11, 8, '#f9c74f');
      line(ctx, 352, 305, 352, 319, '#3a2e1e', 3.4);
      line(ctx, 359, 305, 359, 319, '#3a2e1e', 3.4);
      ell(ctx, 350, 300, 8, 5, 'rgba(255,255,255,0.8)');
      ell(ctx, 363, 300, 8, 5, 'rgba(255,255,255,0.8)');
    }
    // Monstera right
    ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 4;
    [[500, 380], [528, 356], [476, 352], [512, 330]].forEach(function (leaf) {
      ctx.beginPath(); ctx.moveTo(502, 468);
      ctx.quadraticCurveTo(leaf[0] - 8, (leaf[1] + 468) / 2, leaf[0], leaf[1]); ctx.stroke();
      ell(ctx, leaf[0], leaf[1], 26, 17, '#3f8a52');
      ell(ctx, leaf[0] - 8, leaf[1] - 4, 12, 7, '#57a86a');
    });
    // Floor, stepping stones, striped pot (difference: stripes)
    ctx.fillStyle = '#d8c49a'; ctx.fillRect(0, 470, 600, 104);
    ell(ctx, 230, 522, 52, 13, '#b8a888'); ell(ctx, 340, 540, 58, 14, '#c2b294');
    ell(ctx, 452, 522, 46, 12, '#b8a888');
    poly(ctx, [[76, 462], [148, 462], [138, 522], [86, 522]], '#c97b5a');
    if (!twin) {
      ctx.fillStyle = '#fdf3df';
      ctx.fillRect(80, 478, 64, 9); ctx.fillRect(84, 498, 56, 9);
    }
    ctx.fillStyle = '#a85f42'; ctx.fillRect(70, 450, 84, 14);
    for (var gl = 0; gl < 7; gl++) {
      ell(ctx, 84 + gl * 10, 438 - (gl % 3) * 8, 12, 6, gl % 2 ? '#4e9a5f' : '#7cc48a');
    }
    // Watering can (difference: colour)
    var canCol = twin ? '#d1495b' : '#2a9d8f';
    ctx.fillStyle = canCol; rr(ctx, 448, 456, 62, 52, 9); ctx.fill();
    poly(ctx, [[448, 470], [408, 442], [416, 430], [452, 452]], canCol);
    circ(ctx, 412, 434, 9, canCol);
    ctx.beginPath(); ctx.arc(510, 480, 20, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = canCol; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(479, 456, 20, Math.PI, Math.PI * 2);
    ctx.lineWidth = 6; ctx.stroke();
    ell(ctx, 466, 472, 12, 18, 'rgba(255,255,255,0.25)');
    grain(ctx, 99, 220, '#ffffff', 0.05);
  }

  // ----------------------------------------------------------------- Cabin
  function paintAlpineCabin(ctx, twin) {
    ctx.fillStyle = grad(ctx, 0, 574, [[0, '#23204d'], [0.5, '#5a4a7a'], [0.72, '#c97b7a'], [1, '#e8a87c']]);
    ctx.fillRect(0, 0, 600, 574);
    var rng = PL.seededRandom(60606);
    for (var s = 0; s < 110; s++) {
      circ(ctx, rng() * 600, rng() * 260, rng() * 1.6 + 0.6, 'rgba(255,244,214,0.9)');
    }
    if (!twin) star4(ctx, 92, 78, 17, '#ffe9b8');
    else star4(ctx, 92, 78, 6, 'rgba(255,233,184,0.5)');
    star4(ctx, 210, 52, 8, 'rgba(255,233,184,0.8)');
    star4(ctx, 420, 66, 7, 'rgba(255,233,184,0.7)');
    // Moon (difference: thickness)
    circ(ctx, 514, 84, 27, '#f7e8b0');
    circ(ctx, twin ? 500 : 530, 76, twin ? 24 : 22, '#2c2756');
    // Mountains
    poly(ctx, [[-10, 340], [120, 170], [250, 340]], '#4a4a72');
    poly(ctx, [[92, 208], [120, 170], [150, 210], [132, 196], [118, 214], [104, 198]], '#f4f6fb');
    poly(ctx, [[330, 340], [470, 190], [610, 340]], '#55557e');
    poly(ctx, [[442, 226], [470, 190], [500, 228], [484, 214], [468, 232], [456, 216]], '#f4f6fb');
    poly(ctx, [[150, 350], [300, 220], [450, 350]], '#3e3e63');
    poly(ctx, [[268, 254], [300, 220], [334, 256], [316, 242], [300, 260], [284, 244]], '#eef2fa');
    // Snow ground and pine band
    ctx.fillStyle = grad(ctx, 340, 574, [[0, '#eef2fa'], [1, '#cfdaf0']]);
    ctx.fillRect(0, 340, 600, 234);
    ell(ctx, 120, 380, 190, 34, '#e6edf9'); ell(ctx, 480, 396, 190, 38, '#e9effa');
    pineTree(ctx, 44, 392, 96, '#2c4a44', '#38655a');
    pineTree(ctx, 96, 372, 70, '#2c4a44', '#38655a');
    pineTree(ctx, 560, 386, 88, '#2c4a44', '#38655a');
    if (!twin) pineTree(ctx, 528, 438, 118, '#24403a', '#2f574c');
    else ell(ctx, 528, 436, 34, 10, '#dbe5f4');
    pineTree(ctx, 168, 356, 58, '#33544c', '#40685c');
    // Cabin
    ctx.fillStyle = '#7a5238'; ctx.fillRect(206, 316, 208, 156);
    ctx.strokeStyle = 'rgba(60,36,20,0.55)'; ctx.lineWidth = 3;
    for (var log = 0; log < 6; log++) line(ctx, 206, 340 + log * 24, 414, 340 + log * 24, 'rgba(60,36,20,0.45)', 2.6);
    poly(ctx, [[186, 322], [434, 322], [310, 224]], '#5a4030');
    poly(ctx, [[186, 322], [434, 322], [310, 224], [268, 258], [352, 258]], '#f4f6fb');
    poly(ctx, [[196, 316], [424, 316], [310, 230]], 'rgba(244,246,251,0.0)');
    ctx.fillStyle = '#8a8f9a'; ctx.fillRect(374, 196, 34, 64);
    ctx.fillStyle = '#6e7482'; ctx.fillRect(368, 188, 46, 12);
    // Chimney smoke (difference: top puff)
    ell(ctx, 392, 172, 15, 11, 'rgba(240,242,248,0.9)');
    ell(ctx, 404, 146, 19, 13, 'rgba(240,242,248,0.75)');
    if (!twin) ell(ctx, 392, 116, 24, 16, 'rgba(240,242,248,0.55)');
    ell(ctx, 420, 128, 15, 10, 'rgba(240,242,248,0.45)');
    // Windows (difference: left window dark) and door with wreath
    ctx.fillStyle = twin ? '#3d4455' : '#ffd166';
    ctx.fillRect(246, 322, 44, 40);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(344, 322, 0, 0);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(368, 330, 34, 34);
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
    ctx.strokeRect(246, 322, 44, 40); ctx.strokeRect(368, 330, 34, 34);
    line(ctx, 268, 322, 268, 362, '#4a3220', 3); line(ctx, 246, 342, 290, 342, '#4a3220', 3);
    line(ctx, 385, 330, 385, 364, '#4a3220', 3);
    ctx.fillStyle = '#5a3a26'; rr(ctx, 322, 382, 58, 90, 6); ctx.fill();
    circ(ctx, 370, 430, 4.4, '#ffd166');
    if (!twin) {
      ctx.beginPath(); ctx.arc(351, 404, 17, 0, Math.PI * 2);
      ctx.strokeStyle = '#2f6b4a'; ctx.lineWidth = 9; ctx.stroke();
      circ(ctx, 338, 392, 4, '#d1495b'); circ(ctx, 364, 392, 4, '#d1495b');
      circ(ctx, 351, 420, 4, '#d1495b'); circ(ctx, 336, 408, 3.4, '#ffd166');
      circ(ctx, 366, 408, 3.4, '#ffd166');
    }
    // String of lights under the eaves
    var bulbCols = ['#ffd166', '#ef7d6b', '#8fd6b4', '#f4a9c0'];
    for (var bl = 0; bl < 9; bl++) {
      var bx = 222 + bl * 22, by = 330 + Math.sin(bl / 8 * Math.PI) * 8;
      circ(ctx, bx, by, 4.6, bulbCols[bl % 4]);
    }
    // Snowman (difference: scarf colour)
    circ(ctx, 128, 486, 34, '#fbfcfe');
    circ(ctx, 128, 434, 24, '#fbfcfe');
    circ(ctx, 128, 398, 17, '#fbfcfe');
    ctx.strokeStyle = '#c9d4e8'; ctx.lineWidth = 2.4;
    [486, 434, 398].forEach(function (cy, i) {
      ctx.beginPath(); ctx.arc(128, cy, [34, 24, 17][i], 0, Math.PI * 2); ctx.stroke();
    });
    circ(ctx, 122, 394, 2.6, '#2c2c3a'); circ(ctx, 134, 394, 2.6, '#2c2c3a');
    poly(ctx, [[128, 398], [146, 402], [128, 405]], '#e97b2a');
    ctx.fillStyle = twin ? '#3a7bd5' : '#d1495b';
    ctx.fillRect(110, 412, 36, 10);
    ctx.fillRect(136, 420, 11, 26);
    circ(ctx, 128, 438, 3.4, '#2c2c3a'); circ(ctx, 128, 454, 3.4, '#2c2c3a');
    line(ctx, 106, 436, 74, 414, '#6e4c34', 4); line(ctx, 150, 436, 180, 418, '#6e4c34', 4);
    // Skis (difference: colour)
    var skiCol = twin ? '#2a9d8f' : '#d1495b';
    ctx.save(); ctx.translate(452, 470); ctx.rotate(0.32);
    ctx.fillStyle = skiCol; rr(ctx, -16, -58, 11, 116, 5); ctx.fill();
    rr(ctx, 4, -58, 11, 116, 5); ctx.fill();
    ctx.fillStyle = '#fdf8ec'; ctx.fillRect(-16, -20, 11, 7); ctx.fillRect(4, -20, 11, 7);
    ctx.restore();
    line(ctx, 478, 420, 492, 520, '#8a8f9a', 3.4);
    circ(ctx, 477, 418, 5, '#5a4030');
    // Fence (difference: one post)
    line(ctx, 120, 504, 282, 504, '#7a5c42', 6);
    line(ctx, 120, 528, 282, 528, '#7a5c42', 6);
    for (var fp = 0; fp < 5; fp++) {
      if (twin && fp === 2) continue;
      var fx = 128 + fp * 36;
      ctx.fillStyle = '#8a6a4c'; ctx.fillRect(fx, 488, 11, 58);
      ell(ctx, fx + 5.5, 488, 9, 5, '#fbfcfe');
    }
    // Path lantern and footprints
    line(ctx, 300, 520, 300, 486, '#4a4038', 4);
    ctx.fillStyle = '#ffd166'; rr(ctx, 288, 462, 24, 26, 5); ctx.fill();
    ctx.strokeStyle = '#4a4038'; ctx.lineWidth = 3; rr(ctx, 288, 462, 24, 26, 5); ctx.stroke();
    circ(ctx, 300, 475, 34, 'rgba(255,209,102,0.18)');
    ell(ctx, 330, 532, 10, 5, '#c3d0e6'); ell(ctx, 356, 546, 10, 5, '#c3d0e6');
    ell(ctx, 384, 532, 10, 5, '#c3d0e6');
    grain(ctx, 111, 240, '#ffffff', 0.06);
  }

  // --------------------------------------------------------------- Library
  function paintClockworkLibrary(ctx, twin) {
    ctx.fillStyle = grad(ctx, 0, 574, [[0, '#4a3049'], [0.7, '#5e3a4a'], [1, '#6e453c']]);
    ctx.fillRect(0, 0, 600, 574);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 430, 600, 144);
    ctx.strokeStyle = 'rgba(40,20,16,0.6)'; ctx.lineWidth = 3;
    for (var fb = 0; fb < 5; fb++) line(ctx, 0, 452 + fb * 28, 600, 452 + fb * 28, 'rgba(40,20,16,0.5)', 2.6);
    // Rug (difference: centre diamond colour)
    ell(ctx, 300, 508, 196, 52, '#7a3049');
    ell(ctx, 300, 508, 168, 42, '#93405c');
    poly(ctx, [[300, 478], [356, 508], [300, 538], [244, 508]], twin ? '#2a9d8f' : '#e9a13b');
    poly(ctx, [[300, 492], [330, 508], [300, 524], [270, 508]], '#fdf3df');
    // Bookshelves with seeded book spines
    function bookshelf(x, seed, diffRow, diffCol, diffKind) {
      ctx.fillStyle = '#4a2e22'; ctx.fillRect(x, 64, 152, 392);
      ctx.fillStyle = '#5e3a2a'; ctx.fillRect(x + 8, 72, 136, 376);
      var r = PL.seededRandom(seed);
      var cols = ['#a8503c', '#2a7d8f', '#c98a2a', '#5a7d4a', '#7b5ea7', '#b56576', '#3a6ea5', '#d9a05b'];
      for (var row = 0; row < 4; row++) {
        var shelfY = 150 + row * 92;
        var bx = x + 14;
        for (var i = 0; i < 9; i++) {
          var bw = 12 + Math.floor(r() * 6);
          var bh = 52 + Math.floor(r() * 16);
          var col = cols[Math.floor(r() * cols.length)];
          var isDiff = row === diffRow && i === diffCol;
          if (isDiff && diffKind === 'gap' && twin) { bx += bw + 3; continue; }
          if (isDiff && diffKind === 'colour') col = twin ? '#e9c46a' : '#c22f4a';
          ctx.fillStyle = col;
          ctx.fillRect(bx, shelfY - bh, bw, bh);
          ctx.fillStyle = 'rgba(255,240,200,0.75)';
          ctx.fillRect(bx + 2, shelfY - bh + 8, bw - 4, 3);
          ctx.fillRect(bx + 2, shelfY - 14, bw - 4, 3);
          bx += bw + 3;
        }
        ctx.fillStyle = '#4a2e22'; ctx.fillRect(x + 6, shelfY, 140, 9);
      }
    }
    bookshelf(18, 4242, 1, 4, 'colour');   // spine near (96,196)
    bookshelf(430, 9876, 2, 4, 'gap');     // gap near (496,268)
    // Great clock (difference: the time)
    circ(ctx, 300, 118, 40, '#fdf3df');
    ctx.strokeStyle = '#c98a2a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(300, 118, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#4a2e22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(300, 118, 31, 0, Math.PI * 2); ctx.stroke();
    for (var t = 0; t < 12; t++) {
      var ta = (t / 12) * Math.PI * 2;
      circ(ctx, 300 + Math.cos(ta) * 26, 118 + Math.sin(ta) * 26, t % 3 === 0 ? 3 : 1.8, '#4a2e22');
    }
    var hourA = ((twin ? 4 : 7) / 12) * Math.PI * 2 - Math.PI / 2;
    var minA = ((twin ? 40 : 5) / 60) * Math.PI * 2 - Math.PI / 2;
    line(ctx, 300, 118, 300 + Math.cos(hourA) * 18, 118 + Math.sin(hourA) * 18, '#33241e', 5);
    line(ctx, 300, 118, 300 + Math.cos(minA) * 27, 118 + Math.sin(minA) * 27, '#33241e', 3.6);
    circ(ctx, 300, 118, 4.6, '#c22f4a');
    // Arched window (difference: star becomes moon)
    ctx.fillStyle = '#23204d';
    ctx.beginPath();
    ctx.moveTo(258, 252); ctx.lineTo(258, 196);
    ctx.arc(300, 196, 42, Math.PI, 0);
    ctx.lineTo(342, 252); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c98a2a'; ctx.lineWidth = 5; ctx.stroke();
    line(ctx, 300, 156, 300, 252, '#c98a2a', 3.4);
    line(ctx, 258, 210, 342, 210, '#c98a2a', 3.4);
    if (twin) {
      circ(ctx, 300, 196, 15, '#f7e8b0');
      circ(ctx, 308, 190, 13, '#23204d');
    } else {
      star4(ctx, 300, 196, 16, '#ffe9b8');
    }
    circ(ctx, 276, 232, 2.4, '#fff4d6'); circ(ctx, 326, 234, 2.4, '#fff4d6');
    // Globe (difference: continent colour and place)
    circ(ctx, 300, 286, 36, '#7fb8c9');
    ctx.save();
    ctx.beginPath(); ctx.arc(300, 286, 36, 0, Math.PI * 2); ctx.clip();
    ell(ctx, twin ? 316 : 286, twin ? 272 : 278, 17, 12, twin ? '#c98a5a' : '#5a9a5f');
    ell(ctx, 312, 304, 13, 9, '#5a9a5f');
    ell(ctx, 282, 306, 10, 7, '#7ab87f');
    ctx.strokeStyle = 'rgba(40,80,100,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(300, 286, 16, 36, 0, 0, Math.PI * 2); ctx.stroke();
    line(ctx, 264, 286, 336, 286, 'rgba(40,80,100,0.5)', 2);
    ctx.restore();
    ctx.strokeStyle = '#c98a2a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(300, 286, 40, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    line(ctx, 300, 326, 300, 348, '#8a5a2a', 6);
    ell(ctx, 300, 352, 34, 8, '#8a5a2a');
    // Ladder against the right shelf (difference: a rung)
    ctx.save(); ctx.translate(420, 250); ctx.rotate(0.13);
    line(ctx, -16, -130, -16, 150, '#8a6248', 7);
    line(ctx, 16, -130, 16, 150, '#8a6248', 7);
    for (var rung = 0; rung < 7; rung++) {
      if (twin && rung === 2) continue;
      line(ctx, -16, -104 + rung * 38, 16, -104 + rung * 38, '#a97c50', 6);
    }
    ctx.restore();
    // Reading lamp (difference: shade colour)
    circ(ctx, 118, 386, 62, 'rgba(255,205,110,0.16)');
    poly(ctx, [[88, 386], [148, 386], [134, 344], [102, 344]], twin ? '#3f8a52' : '#e9a13b');
    line(ctx, 118, 386, 118, 478, '#4a2e22', 6);
    ell(ctx, 118, 484, 30, 8, '#4a2e22');
    circ(ctx, 118, 392, 9, '#ffe9b8');
    // Armchair and cat (difference: cat present or not)
    ctx.fillStyle = '#7a3b4f'; rr(ctx, 150, 410, 86, 74, 16); ctx.fill();
    ctx.fillStyle = '#93405c'; rr(ctx, 158, 396, 70, 44, 14); ctx.fill();
    ctx.fillStyle = '#7a3b4f'; rr(ctx, 142, 438, 26, 52, 12); ctx.fill();
    rr(ctx, 218, 438, 26, 52, 12); ctx.fill();
    ell(ctx, 193, 470, 34, 13, '#e9c46a');
    if (!twin) sittingCat(ctx, 188, 458, 0.92, '#33241e');
    // Candle table (difference: candle count)
    ctx.fillStyle = '#4a2e22'; ctx.fillRect(428, 430, 92, 10);
    line(ctx, 440, 440, 436, 492, '#4a2e22', 6);
    line(ctx, 508, 440, 512, 492, '#4a2e22', 6);
    function candle(x, h) {
      ctx.fillStyle = '#fdf3df'; ctx.fillRect(x - 6, 430 - h, 12, h);
      ell(ctx, x, 430 - h - 9, 5, 9, '#ffb84d');
      circ(ctx, x, 430 - h - 9, 16, 'rgba(255,190,90,0.18)');
    }
    candle(448, 34);
    if (!twin) candle(474, 46);
    candle(500, 28);
    // Pendant lights and plant
    [210, 390].forEach(function (px) {
      line(ctx, px, 0, px, 44, '#2c1c16', 3);
      poly(ctx, [[px - 20, 66], [px + 20, 66], [px + 10, 44], [px - 10, 44]], '#c98a2a');
      circ(ctx, px, 72, 7, '#ffe9b8');
      circ(ctx, px, 72, 26, 'rgba(255,205,110,0.14)');
    });
    poly(ctx, [[262, 452], [296, 452], [290, 486], [268, 486]], '#a8503c');
    for (var lf = 0; lf < 7; lf++) {
      ell(ctx, 262 + lf * 6, 440 - (lf % 3) * 9, 13, 6, lf % 2 ? '#4e9a5f' : '#67b877');
    }
    grain(ctx, 131, 220, '#ffffff', 0.04);
  }

  PL.paintHarborDawn = paintHarborDawn;
  PL.paintNightMarket = paintNightMarket;
  PL.paintGreenhouse = paintGreenhouse;
  PL.paintAlpineCabin = paintAlpineCabin;
  PL.paintClockworkLibrary = paintClockworkLibrary;
})();
