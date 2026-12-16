// Pairlight Atelier — game state and rules.
// Owns the current scene, found set, timer, score, combo, hints and the
// flow between menu, hunting, scene-complete and campaign-complete screens.
// Rendering reads this state; input mutates it through the functions here.
(function () {
  'use strict';
  var PL = (window.PL = window.PL || {});

  var S = (PL.state = {
    screen: 'menu', // menu | playing | sceneDone | campaignDone | timeUp
    mode: 'campaign', // campaign | daily
    difficultyIndex: 1,
    sceneIndex: 0,
    twinOnLeft: false,
    found: [],
    score: 0,
    sceneScore: 0,
    combo: 0,
    bestCombo: 0,
    mistakes: 0,
    hintsUsed: 0,
    timeLeft: 0,
    timeLimit: 0,
    elapsed: 0,
    message: '',
    messageUntil: 0,
    hint: null, // { index, until }
    hintCooldownUntil: 0,
    shakeUntil: 0,
    lastMistake: null, // { panel, x, y, until }
    pops: [], // { index, startedAt } ring animations
    floaters: [], // { x, y, text, startedAt, color }
    cursor: { panel: 0, x: 300, y: 287, visible: false },
    demo: false,
    stars: 0,
    lastTickSecond: -1
  });

  PL.difficulty = function () {
    return PL.DIFFICULTIES[S.difficultyIndex];
  };
  PL.currentScene = function () {
    return PL.SCENES[S.sceneIndex];
  };
  PL.remainingCount = function () {
    return PL.currentScene().differences.length - S.found.length;
  };
  PL.isFound = function (index) {
    return S.found.indexOf(index) !== -1;
  };

  function say(text, now, seconds) {
    S.message = text;
    S.messageUntil = now + (seconds || 3.2) * 1000;
  }
  PL.say = say;

  PL.startScene = function (sceneIndex, now, keepScore) {
    var scene = PL.SCENES[sceneIndex];
    S.sceneIndex = sceneIndex;
    S.found = [];
    S.combo = 0;
    S.mistakes = 0;
    S.hintsUsed = 0;
    S.sceneScore = 0;
    if (!keepScore) S.score = 0;
    S.timeLimit = Math.round(scene.timeLimit * PL.difficulty().timeScale);
    S.timeLeft = S.timeLimit;
    S.elapsed = 0;
    S.hint = null;
    S.pops = [];
    S.floaters = [];
    S.lastMistake = null;
    S.lastTickSecond = -1;
    S.screen = 'playing';
    say(scene.name + ' — find ' + scene.differences.length + ' differences.', now, 3.6);
  };

  PL.startCampaign = function (now) {
    S.mode = 'campaign';
    S.twinOnLeft = false;
    PL.startScene(0, now, false);
  };

  PL.startDaily = function (now) {
    var daily = PL.dailyPuzzle(new Date());
    S.mode = 'daily';
    S.twinOnLeft = daily.twinOnLeft;
    PL.startScene(daily.sceneIndex, now, false);
    say('Daily puzzle — ' + PL.currentScene().name + '. One scene, full focus.', now, 3.6);
  };

  // A click (or keyboard mark) at panel-space x,y on panel 0 or 1.
  // Returns 'found', 'already', 'mistake' or 'ignored'.
  PL.markAt = function (panel, x, y, now) {
    if (S.screen !== 'playing') return 'ignored';
    var diffs = PL.currentScene().differences;
    var tolerance = PL.difficulty().tolerance;
    var best = -1, bestDist = Infinity;
    diffs.forEach(function (d, i) {
      var dist = Math.hypot(d.x - x, d.y - y);
      if (dist < d.r + tolerance && dist < bestDist) { best = i; bestDist = dist; }
    });
    if (best === -1) {
      S.mistakes++;
      S.combo = 0;
      S.score = Math.max(0, S.score - 50);
      S.sceneScore = Math.max(0, S.sceneScore - 50);
      S.timeLeft = Math.max(0, S.timeLeft - 5);
      S.shakeUntil = now + 380;
      S.lastMistake = { panel: panel, x: x, y: y, until: now + 650 };
      say('Not there — minus 5 seconds. Keep looking.', now, 2.4);
      PL.playMistake();
      return 'mistake';
    }
    if (PL.isFound(best)) {
      say('Already ringed: ' + diffs[best].label + '.', now, 2.2);
      PL.playClick();
      return 'already';
    }
    S.found.push(best);
    S.combo++;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    var points = 100 + (S.combo - 1) * 25;
    S.score += points;
    S.sceneScore += points;
    S.pops.push({ index: best, startedAt: now });
    var panelX = panel === 0 ? PL.PANEL_LEFT_X : PL.PANEL_RIGHT_X;
    S.floaters.push({
      x: panelX + diffs[best].x, y: PL.PANEL_Y + diffs[best].y - diffs[best].r - 12,
      text: '+' + points, startedAt: now, color: '#ffd166'
    });
    if (S.hint && S.hint.index === best) S.hint = null;
    PL.playFind(S.combo - 1);
    var left = PL.remainingCount();
    if (left === 0) {
      finishScene(now);
    } else {
      say('Found — ' + diffs[best].label + '. ' + left + (left === 1 ? ' left!' : ' left.'), now, 3);
    }
    return 'found';
  };

  function finishScene(now) {
    var timeBonus = Math.round(S.timeLeft) * 2;
    S.score += timeBonus;
    S.sceneScore += timeBonus;
    S.stars = S.mistakes === 0 && S.hintsUsed === 0 ? 3
      : (S.mistakes <= 3 && S.hintsUsed <= 2 ? 2 : 1);
    var isLast = S.mode === 'daily' || S.sceneIndex >= PL.SCENES.length - 1;
    S.screen = isLast ? 'campaignDone' : 'sceneDone';
    say('Scene complete! Time bonus +' + timeBonus + '.', now, 5);
    if (isLast) PL.playCampaignComplete(); else PL.playSceneComplete();
  }
  PL.finishScene = finishScene;

  PL.nextScene = function (now) {
    if (S.sceneIndex < PL.SCENES.length - 1) {
      PL.startScene(S.sceneIndex + 1, now, true);
    }
  };

  // Hint: pulse a generous ring around one unfound difference on both
  // panels. Costs points, brief cooldown, never marks it for you.
  PL.useHint = function (now) {
    if (S.screen !== 'playing') return false;
    if (now < S.hintCooldownUntil) {
      say('The lamp is recharging…', now, 1.6);
      return false;
    }
    var unfound = PL.currentScene().differences
      .map(function (_, i) { return i; })
      .filter(function (i) { return !PL.isFound(i); });
    if (!unfound.length) return false;
    var pick = unfound[Math.floor(Math.random() * unfound.length)];
    var cost = PL.difficulty().hintCost;
    S.score = Math.max(0, S.score - cost);
    S.sceneScore = Math.max(0, S.sceneScore - cost);
    S.hintsUsed++;
    S.combo = 0;
    S.hint = { index: pick, until: now + 2800 };
    S.hintCooldownUntil = now + 6000;
    say('Hint lamp lit (−' + cost + '). Watch the pulsing ring.', now, 2.8);
    PL.playHint();
    return true;
  };

  PL.updateTimer = function (dtSeconds, now) {
    if (S.screen !== 'playing' || S.demo) return;
    S.elapsed += dtSeconds;
    S.timeLeft -= dtSeconds;
    if (S.timeLeft <= 10.5 && S.timeLeft > 0) {
      var whole = Math.ceil(S.timeLeft);
      if (whole !== S.lastTickSecond) {
        S.lastTickSecond = whole;
        PL.playTick();
      }
    }
    if (S.timeLeft <= 0) {
      S.timeLeft = 0;
      S.screen = 'timeUp';
      say('Time is up — the twin keeps its secrets. Try again?', now, 6);
      PL.playTimeUp();
    }
  };

  PL.formatTime = function (seconds) {
    var s = Math.max(0, Math.ceil(seconds));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  };
})();
