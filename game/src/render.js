// Pairlight Atelier — rendering.
// Draws the whole 1280 x 800 board each frame: header with the remaining
// counter, the two scene panels with gold rings on both, footer controls
// and overlay cards. Clickable regions are rebuilt into PL.buttons so
// input.js hit-tests exactly what was drawn.
(function () {
  'use strict';
  var PL = (window.PL = window.PL || {});
  PL.buttons = [];

  var INK = '#f7ecd2';
  var DIM = '#c9bce0';
  var GOLD = '#f2c14e';
  var GOLD_BRIGHT = '#ffd166';
  var CARD = '#241b3d';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function text(ctx, str, x, y, font, fill, align) {
    ctx.font = font; ctx.fillStyle = fill;
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }
  function button(ctx, id, x, y, w, h, label, primary) {
    ctx.save();
    rr(ctx, x, y, w, h, 12);
    ctx.fillStyle = primary ? GOLD : '#352a55';
    ctx.fill();
    ctx.strokeStyle = primary ? GOLD_BRIGHT : '#6a5a9e';
    ctx.lineWidth = 2; ctx.stroke();
    text(ctx, label, x + w / 2, y + h / 2 + 1,
      'bold 19px Georgia, serif', primary ? '#2a1e10' : INK, 'center');
    ctx.restore();
    PL.buttons.push({ id: id, x: x, y: y, w: w, h: h });
  }

  function drawHeader(ctx, now) {
    var S = PL.state;
    var scene = PL.currentScene();
    text(ctx, 'PAIRLIGHT ATELIER', 26, 34, 'bold 31px Georgia, serif', INK);
    text(ctx, scene.subtitle + (S.mode === 'daily' ? ' · daily seed' : ''),
      27, 66, 'italic 18px Georgia, serif', DIM);
    text(ctx, scene.name, 27, 92, 'bold 20px Georgia, serif', GOLD_BRIGHT);

    // The remaining counter: the biggest thing on the board.
    var left = PL.remainingCount();
    var total = scene.differences.length;
    rr(ctx, 470, 12, 340, 94, 18);
    ctx.fillStyle = CARD; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    var pulse = left <= 2 && S.screen === 'playing'
      ? 1 + Math.sin(now / 160) * 0.05 : 1;
    ctx.save();
    ctx.translate(640, 46); ctx.scale(pulse, pulse);
    text(ctx, left + ' LEFT', 0, 0, 'bold 52px Georgia, serif',
      left === 0 ? '#8fd6b4' : GOLD_BRIGHT, 'center');
    ctx.restore();
    for (var i = 0; i < total; i++) {
      ctx.beginPath();
      ctx.arc(640 - (total - 1) * 13 + i * 26, 86, 7, 0, Math.PI * 2);
      if (PL.isFound(i)) { ctx.fillStyle = GOLD; ctx.fill(); }
      else { ctx.strokeStyle = '#8a7ab8'; ctx.lineWidth = 2.4; ctx.stroke(); }
    }
    void total;

    // Timer and score, right side.
    var urgent = S.timeLeft <= 30 && S.screen === 'playing';
    text(ctx, PL.formatTime(S.timeLeft), 1254, 36,
      'bold 40px Georgia, serif',
      urgent && Math.floor(now / 400) % 2 ? '#ff8a7a' : INK, 'right');
    var barW = 210;
    rr(ctx, 1254 - barW, 62, barW, 12, 6);
    ctx.fillStyle = '#352a55'; ctx.fill();
    var frac = S.timeLimit ? Math.max(0, S.timeLeft / S.timeLimit) : 0;
    if (frac > 0) {
      rr(ctx, 1254 - barW, 62, Math.max(12, barW * frac), 12, 6);
      ctx.fillStyle = urgent ? '#ff8a7a' : '#8fd6b4'; ctx.fill();
    }
    text(ctx, 'SCORE ' + S.score, 1254, 92, 'bold 20px Georgia, serif', INK, 'right');
    if (S.combo >= 2) {
      text(ctx, 'COMBO x' + S.combo, 1018, 92, 'bold 20px Georgia, serif', '#ffb84d', 'right');
    }
  }

  function drawPanel(ctx, panel, now, shakeX) {
    var S = PL.state;
    var scene = PL.currentScene();
    var x = (panel === 0 ? PL.PANEL_LEFT_X : PL.PANEL_RIGHT_X) + shakeX;
    var y = PL.PANEL_Y;
    var isTwin = S.twinOnLeft ? panel === 0 : panel === 1;

    ctx.save();
    rr(ctx, x - 4, y - 4, PL.PANEL_W + 8, PL.PANEL_H + 8, 14);
    ctx.fillStyle = '#0f0b1e'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.rect(x, y, PL.PANEL_W, PL.PANEL_H);
    ctx.clip();
    ctx.translate(x, y);
    PL[scene.painter](ctx, isTwin);
    ctx.restore();

    // Panel label chip.
    ctx.save();
    rr(ctx, x + 12, y + 12, 118, 30, 15);
    ctx.fillStyle = 'rgba(20,14,38,0.78)'; ctx.fill();
    ctx.strokeStyle = 'rgba(242,193,78,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, isTwin ? 'THE TWIN' : 'ORIGINAL', x + 71, y + 28,
      'bold 15px Georgia, serif', GOLD_BRIGHT, 'center');
    ctx.restore();

    drawMarkers(ctx, x, y, now);
    drawHintPulse(ctx, x, y, now);
    if (S.lastMistake && S.lastMistake.panel === panel && now < S.lastMistake.until) {
      var m = S.lastMistake;
      ctx.save();
      ctx.strokeStyle = '#ff6b5e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      var r = 15;
      ctx.beginPath();
      ctx.moveTo(x + m.x - r, y + m.y - r); ctx.lineTo(x + m.x + r, y + m.y + r);
      ctx.moveTo(x + m.x + r, y + m.y - r); ctx.lineTo(x + m.x - r, y + m.y + r);
      ctx.stroke();
      ctx.restore();
    }
    if (S.cursor.visible && S.cursor.panel === panel && S.screen === 'playing') {
      ctx.save();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x + S.cursor.x, y + S.cursor.y, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = GOLD_BRIGHT;
      ctx.beginPath(); ctx.arc(x + S.cursor.x, y + S.cursor.y, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawMarkers(ctx, panelX, panelY, now) {
    var S = PL.state;
    var diffs = PL.currentScene().differences;
    S.found.forEach(function (index) {
      var d = diffs[index];
      var pop = S.pops.filter(function (p) { return p.index === index; })[0];
      var scale = 1;
      if (pop) {
        var t = Math.min(1, (now - pop.startedAt) / 450);
        scale = 1 + Math.sin(t * Math.PI) * 0.45 * (1 - t);
      }
      var r = (d.r + 9) * scale;
      ctx.save();
      ctx.beginPath(); ctx.arc(panelX + d.x, panelY + d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(20,14,38,0.55)'; ctx.lineWidth = 9; ctx.stroke();
      ctx.beginPath(); ctx.arc(panelX + d.x, panelY + d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(panelX + d.x, panelY + d.y, r - 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 2; ctx.stroke();
      // A small check badge at the ring's shoulder.
      var bx = panelX + d.x + r * 0.72, by = panelY + d.y - r * 0.72;
      ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fillStyle = GOLD; ctx.fill();
      ctx.strokeStyle = '#2a1e10'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 5.5, by + 0.5); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawHintPulse(ctx, panelX, panelY, now) {
    var S = PL.state;
    if (!S.hint || now > S.hint.until) return;
    var d = PL.currentScene().differences[S.hint.index];
    ctx.save();
    for (var i = 0; i < 3; i++) {
      var phase = ((now / 900) + i / 3) % 1;
      var r = 22 + phase * 42;
      ctx.beginPath();
      ctx.arc(panelX + d.x, panelY + d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,209,102,' + (0.85 * (1 - phase)).toFixed(3) + ')';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(panelX + d.x, panelY + d.y, 20, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD_BRIGHT; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.restore();
  }

  function drawFooter(ctx, now) {
    var S = PL.state;
    var diff = PL.difficulty();
    var hintReady = now >= S.hintCooldownUntil;
    button(ctx, 'hint', 24, 712, 218, 52,
      'Hint lamp (H)  -' + diff.hintCost, hintReady && S.screen === 'playing');
    button(ctx, 'difficulty', 256, 712, 216, 52, 'Pace: ' + diff.name, false);
    button(ctx, 'daily', 486, 712, 188, 52, 'Daily seed', false);
    button(ctx, 'menu', 688, 712, 128, 52, 'Menu', false);

    // Scene progress pips.
    for (var i = 0; i < PL.SCENES.length; i++) {
      ctx.beginPath();
      ctx.arc(852 + i * 34, 724, 10, 0, Math.PI * 2);
      if (i === S.sceneIndex) { ctx.fillStyle = GOLD; ctx.fill(); }
      else if (i < S.sceneIndex && S.mode === 'campaign') {
        ctx.fillStyle = '#8fd6b4'; ctx.fill();
      } else { ctx.strokeStyle = '#8a7ab8'; ctx.lineWidth = 2.4; ctx.stroke(); }
      text(ctx, String(i + 1), 852 + i * 34, 725, 'bold 12px Georgia, serif',
        i === S.sceneIndex ? '#2a1e10' : DIM, 'center');
    }
    text(ctx, 'Click either picture to ring a difference', 1254, 724,
      '16px Georgia, serif', DIM, 'right');
    text(ctx, 'Arrows + Enter mark · H hint · M mute · R restart', 1254, 750,
      '15px Georgia, serif', '#9a8ab8', 'right');

    if (S.message && now < S.messageUntil) {
      text(ctx, S.message, 420, 782, 'italic bold 19px Georgia, serif', INK, 'center');
    }
  }

  function drawFloaters(ctx, now) {
    PL.state.floaters = PL.state.floaters.filter(function (f) {
      return now - f.startedAt < 1400;
    });
    PL.state.floaters.forEach(function (f) {
      var t = (now - f.startedAt) / 1400;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      text(ctx, f.text, f.x, f.y - t * 46, 'bold 30px Georgia, serif', f.color, 'center');
      ctx.restore();
    });
  }

  function overlayCard(ctx, w, h) {
    ctx.fillStyle = 'rgba(12,8,26,0.72)';
    ctx.fillRect(0, 0, 1280, 800);
    var x = (1280 - w) / 2, y = (800 - h) / 2;
    rr(ctx, x, y, w, h, 22);
    ctx.fillStyle = CARD; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    return { x: x, y: y };
  }

  function drawMenu(ctx) {
    var card = overlayCard(ctx, 760, 560);
    var cx = 640;
    text(ctx, 'PAIRLIGHT ATELIER', cx, card.y + 62, 'bold 46px Georgia, serif', INK, 'center');
    text(ctx, 'Two pictures, painted as twins. Ring every difference hiding between them.',
      cx, card.y + 104, 'italic 19px Georgia, serif', DIM, 'center');
    PL.SCENES.forEach(function (scene, i) {
      var y = card.y + 148 + i * 40;
      text(ctx, (i + 1) + '.  ' + scene.name, card.x + 90, y,
        'bold 21px Georgia, serif', INK);
      text(ctx, scene.differences.length + ' differences', card.x + 670, y,
        '19px Georgia, serif', GOLD_BRIGHT, 'right');
    });
    text(ctx, 'Click either picture · a miss costs 5 seconds · H lights the hint lamp',
      cx, card.y + 366, '17px Georgia, serif', DIM, 'center');
    button(ctx, 'start', cx - 300, card.y + 402, 286, 60, 'Start the campaign', true);
    button(ctx, 'daily', cx + 14, card.y + 402, 286, 60, 'Daily seed puzzle', false);
    button(ctx, 'difficulty', cx - 150, card.y + 478, 300, 48,
      'Pace: ' + PL.difficulty().name, false);
  }

  function drawSceneDone(ctx, campaign) {
    var S = PL.state;
    var card = overlayCard(ctx, 640, 470);
    var cx = 640;
    text(ctx, campaign ? 'THE ATELIER IS YOURS' : 'SCENE COMPLETE', cx, card.y + 64,
      'bold 40px Georgia, serif', INK, 'center');
    for (var i = 0; i < 3; i++) {
      text(ctx, '★', cx - 56 + i * 56, card.y + 122, '52px Georgia, serif',
        i < S.stars ? GOLD_BRIGHT : '#554a78', 'center');
    }
    var lines = [
      PL.currentScene().name + ' — every difference ringed',
      'Scene score  ' + S.sceneScore + '      Total  ' + S.score,
      'Best combo x' + Math.max(1, S.bestCombo) +
        '   ·   misses ' + S.mistakes + '   ·   hints ' + S.hintsUsed,
      'Time to spare  ' + PL.formatTime(S.timeLeft)
    ];
    lines.forEach(function (lineStr, i) {
      text(ctx, lineStr, cx, card.y + 178 + i * 38,
        (i === 0 ? 'italic ' : '') + '21px Georgia, serif',
        i === 0 ? DIM : INK, 'center');
    });
    if (campaign) {
      button(ctx, 'again', cx - 296, card.y + 352, 286, 58, 'Play again', true);
      button(ctx, 'menu', cx + 10, card.y + 352, 286, 58, 'Back to menu', false);
    } else {
      button(ctx, 'next', cx - 296, card.y + 352, 286, 58,
        'Next: ' + PL.SCENES[S.sceneIndex + 1].name, true);
      button(ctx, 'menu', cx + 10, card.y + 352, 286, 58, 'Back to menu', false);
    }
  }

  function drawTimeUp(ctx) {
    var S = PL.state;
    var card = overlayCard(ctx, 620, 400);
    var cx = 640;
    text(ctx, 'TIME IS UP', cx, card.y + 66, 'bold 42px Georgia, serif', '#ff8a7a', 'center');
    text(ctx, PL.remainingCount() + ' differences stayed hidden in ' +
      PL.currentScene().name + '.', cx, card.y + 122,
      'italic 21px Georgia, serif', DIM, 'center');
    text(ctx, 'Score so far  ' + S.score, cx, card.y + 172,
      'bold 24px Georgia, serif', INK, 'center');
    button(ctx, 'retry', cx - 286, card.y + 238, 276, 58, 'Try this scene again', true);
    button(ctx, 'menu', cx + 10, card.y + 238, 276, 58, 'Back to menu', false);
    text(ctx, 'Tip: the hint lamp (H) pulses around one hiding place.',
      cx, card.y + 344, '17px Georgia, serif', DIM, 'center');
  }

  PL.renderBoard = function (ctx, now) {
    var S = PL.state;
    PL.buttons = [];
    var bg = ctx.createLinearGradient(0, 0, 0, 800);
    bg.addColorStop(0, '#2a2144');
    bg.addColorStop(1, '#171126');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1280, 800);

    var shakeX = 0;
    if (now < S.shakeUntil) {
      shakeX = Math.sin((S.shakeUntil - now) / 28) * 7 *
        ((S.shakeUntil - now) / 380);
    }
    drawHeader(ctx, now);
    drawPanel(ctx, 0, now, shakeX);
    drawPanel(ctx, 1, now, shakeX);
    drawFooter(ctx, now);
    drawFloaters(ctx, now);

    if (S.screen === 'playing' && S.timeLeft <= 15 && !S.demo) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,107,94,' +
        (0.35 + 0.3 * Math.sin(now / 180)).toFixed(3) + ')';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, 1270, 790);
      ctx.restore();
    }
    if (S.screen === 'menu') drawMenu(ctx);
    else if (S.screen === 'sceneDone') drawSceneDone(ctx, false);
    else if (S.screen === 'campaignDone') drawSceneDone(ctx, true);
    else if (S.screen === 'timeUp') drawTimeUp(ctx);
  };
})();
