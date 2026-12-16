// Pairlight Atelier — synthesized sound.
// No audio files: every cue is a few WebAudio oscillators shaped by gain
// envelopes. The context is created lazily on the first user gesture, as
// browsers require, and M mutes the whole atelier.
(function () {
  'use strict';
  var PL = (window.PL = window.PL || {});

  var ctx = null;
  var master = null;
  PL.muted = false;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  }
  PL.unlockAudio = ensureContext;

  function tone(freq, startIn, dur, type, peak, slideTo) {
    if (!ensureContext() || PL.muted) return;
    var t0 = ctx.currentTime + startIn;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak || 0.22, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  // A find rings brighter as the combo climbs: a two-note chime whose root
  // walks up a pentatonic ladder.
  PL.playFind = function (combo) {
    var ladder = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];
    var root = ladder[Math.min(combo, ladder.length - 1)];
    tone(root, 0, 0.34, 'sine', 0.26);
    tone(root * 1.5, 0.07, 0.4, 'sine', 0.2);
    tone(root * 2, 0.14, 0.46, 'triangle', 0.12);
  };

  PL.playMistake = function () {
    tone(196, 0, 0.24, 'triangle', 0.24, 147);
    tone(98, 0, 0.3, 'sine', 0.2, 82);
  };

  PL.playHint = function () {
    tone(1567.98, 0, 0.5, 'sine', 0.12);
    tone(2093.0, 0.12, 0.55, 'sine', 0.09);
    tone(2637.0, 0.24, 0.6, 'sine', 0.06);
  };

  PL.playClick = function () {
    tone(740, 0, 0.09, 'triangle', 0.14);
  };

  PL.playTick = function () {
    tone(1174.7, 0, 0.07, 'square', 0.045);
  };

  PL.playSceneComplete = function () {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
      tone(f, i * 0.13, 0.55, 'triangle', 0.22);
      tone(f * 2, i * 0.13, 0.4, 'sine', 0.07);
    });
  };

  PL.playCampaignComplete = function () {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach(function (f, i) {
      tone(f, i * 0.16, 0.8, 'triangle', 0.22);
    });
    tone(261.63, 0, 1.6, 'sine', 0.1);
    tone(392, 0.32, 1.4, 'sine', 0.08);
  };

  PL.playTimeUp = function () {
    tone(440, 0, 0.4, 'triangle', 0.2, 440);
    tone(349.23, 0.32, 0.5, 'triangle', 0.2, 349.23);
    tone(261.63, 0.68, 0.9, 'triangle', 0.22, 261.63);
  };

  PL.toggleMute = function () {
    PL.muted = !PL.muted;
    if (!PL.muted) PL.playClick();
    return PL.muted;
  };
})();
