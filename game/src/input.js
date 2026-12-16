// Pairlight Atelier — input.
// Mouse clicks land on either panel or on the buttons render.js registered;
// the keyboard drives a crosshair cursor, the hint lamp and scene flow, so
// the whole game is playable without touching the mouse.
(function () {
  'use strict';
  var PL = (window.PL = window.PL || {});

  function boardPoint(canvas, event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (1280 / rect.width),
      y: (event.clientY - rect.top) * (800 / rect.height)
    };
  }

  function panelAt(point) {
    if (point.y < PL.PANEL_Y || point.y > PL.PANEL_Y + PL.PANEL_H) return -1;
    if (point.x >= PL.PANEL_LEFT_X && point.x <= PL.PANEL_LEFT_X + PL.PANEL_W) return 0;
    if (point.x >= PL.PANEL_RIGHT_X && point.x <= PL.PANEL_RIGHT_X + PL.PANEL_W) return 1;
    return -1;
  }

  PL.handleButton = function (id, now) {
    var S = PL.state;
    PL.unlockAudio();
    if (id === 'hint') { PL.useHint(now); return; }
    PL.playClick();
    if (id === 'start' || id === 'again') PL.startCampaign(now);
    else if (id === 'daily') PL.startDaily(now);
    else if (id === 'next') PL.nextScene(now);
    else if (id === 'retry') PL.startScene(S.sceneIndex, now, S.mode === 'campaign');
    else if (id === 'menu') { S.screen = 'menu'; }
    else if (id === 'difficulty') {
      S.difficultyIndex = (S.difficultyIndex + 1) % PL.DIFFICULTIES.length;
      PL.say('Pace: ' + PL.difficulty().name +
        ' — applies from the next scene.', now, 2.6);
    }
  };

  PL.attachInput = function (canvas) {
    canvas.addEventListener('pointerdown', function (event) {
      var now = performance.now();
      PL.unlockAudio();
      var point = boardPoint(canvas, event);
      for (var i = PL.buttons.length - 1; i >= 0; i--) {
        var b = PL.buttons[i];
        if (point.x >= b.x && point.x <= b.x + b.w &&
            point.y >= b.y && point.y <= b.y + b.h) {
          PL.handleButton(b.id, now);
          return;
        }
      }
      var panel = panelAt(point);
      if (panel !== -1 && PL.state.screen === 'playing') {
        var originX = panel === 0 ? PL.PANEL_LEFT_X : PL.PANEL_RIGHT_X;
        PL.state.cursor.visible = false;
        PL.markAt(panel, point.x - originX, point.y - PL.PANEL_Y, now);
      }
    });

    window.addEventListener('keydown', function (event) {
      var now = performance.now();
      var S = PL.state;
      var key = event.key.toLowerCase();
      PL.unlockAudio();

      if (key === 'm') {
        PL.say(PL.toggleMute() ? 'Sound off.' : 'Sound on.', now, 1.8);
        return;
      }
      if (key === 'h') { PL.useHint(now); return; }
      if (key === 'r' && S.screen !== 'menu') {
        PL.startScene(S.sceneIndex, now, S.mode === 'campaign');
        return;
      }
      if (key >= '1' && key <= '5' && S.screen === 'menu') {
        S.mode = 'campaign'; S.twinOnLeft = false;
        PL.startScene(Number(key) - 1, now, false);
        return;
      }
      if (key === 'enter' || key === ' ') {
        event.preventDefault();
        if (S.screen === 'menu') PL.startCampaign(now);
        else if (S.screen === 'sceneDone') PL.nextScene(now);
        else if (S.screen === 'campaignDone') PL.startCampaign(now);
        else if (S.screen === 'timeUp') PL.startScene(S.sceneIndex, now, true);
        else if (S.screen === 'playing') {
          PL.markAt(S.cursor.panel, S.cursor.x, S.cursor.y, now);
        }
        return;
      }
      if (key === 'tab') {
        event.preventDefault();
        S.cursor.panel = S.cursor.panel === 0 ? 1 : 0;
        S.cursor.visible = true;
        return;
      }
      var step = event.shiftKey ? 42 : 16;
      var moved = true;
      if (key === 'arrowleft' || key === 'a') S.cursor.x -= step;
      else if (key === 'arrowright' || key === 'd') S.cursor.x += step;
      else if (key === 'arrowup' || key === 'w') S.cursor.y -= step;
      else if (key === 'arrowdown' || key === 's') S.cursor.y += step;
      else moved = false;
      if (moved) {
        event.preventDefault();
        S.cursor.visible = true;
        S.cursor.x = Math.max(8, Math.min(PL.PANEL_W - 8, S.cursor.x));
        S.cursor.y = Math.max(8, Math.min(PL.PANEL_H - 8, S.cursor.y));
      }
    });
  };
})();
