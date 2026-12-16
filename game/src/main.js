// Pairlight Atelier — boot and main loop.
// Wires the canvas, input and renderer together and runs the frame loop.
// A demo query string (for example ?scene=2&found=3&hint=1) deals a frozen
// mid-hunt board: the timer holds still and the first differences are
// already ringed, which is how the entry screenshots were taken.
(function () {
  'use strict';
  var PL = window.PL;
  var canvas = document.getElementById('board');
  var ctx = canvas.getContext('2d');

  function applyDemoParams(now) {
    var params = new URLSearchParams(window.location.search);
    if (!params.has('scene') && !params.has('found')) return false;
    var S = PL.state;
    var sceneIndex = Math.max(0, Math.min(PL.SCENES.length - 1,
      (parseInt(params.get('scene') || '1', 10) || 1) - 1));
    S.demo = true;
    S.mode = params.get('mode') === 'daily' ? 'daily' : 'campaign';
    S.twinOnLeft = params.get('twin') === 'left';
    PL.startScene(sceneIndex, now, false);
    var total = PL.currentScene().differences.length;
    var found = Math.max(0, Math.min(total - 1,
      parseInt(params.get('found') || '0', 10) || 0));
    for (var i = 0; i < found; i++) {
      S.found.push(i);
      S.pops.push({ index: i, startedAt: now - 2000 });
    }
    S.combo = Math.max(0, parseInt(params.get('combo') || '0', 10) || 0);
    S.bestCombo = S.combo;
    S.score = found * 125 + S.combo * 25;
    S.sceneScore = S.score;
    var time = parseInt(params.get('time') || '', 10);
    if (time > 0) S.timeLeft = Math.min(S.timeLimit, time);
    if (params.get('hint') === '1' && found < total) {
      var hintAt = parseInt(params.get('hintAt') || '', 10);
      var hintIndex = hintAt >= found && hintAt < total ? hintAt : found;
      S.hint = { index: hintIndex, until: now + 60000 };
      S.hintsUsed = 1;
    }
    var left = PL.remainingCount();
    PL.say(found + ' ringed in gold — ' + left + ' still hiding. Click either picture!',
      now, 600);
    return true;
  }

  var bootTime = performance.now();
  if (!applyDemoParams(bootTime)) {
    PL.state.screen = 'menu';
    PL.state.timeLeft = PL.SCENES[0].timeLimit;
    PL.state.timeLimit = PL.SCENES[0].timeLimit;
  }
  PL.attachInput(canvas);

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    PL.updateTimer(dt, now);
    PL.renderBoard(ctx, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
