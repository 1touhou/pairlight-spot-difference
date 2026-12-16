// Pairlight Atelier — scene catalogue.
// Each scene is data: a painter name plus its differences. A difference is a
// point and radius in panel space (600 x 574) and the words shown when it is
// found. The painters in art.js read the same coordinates, drawing the left
// panel as the original and the right panel with every difference applied.
(function () {
  'use strict';
  var PL = (window.PL = window.PL || {});

  PL.PANEL_W = 600;
  PL.PANEL_H = 574;
  PL.PANEL_LEFT_X = 24;
  PL.PANEL_RIGHT_X = 656;
  PL.PANEL_Y = 118;

  PL.SCENES = [
    {
      id: 'harbor',
      name: 'Harbor Dawn',
      subtitle: 'Scene 1 · a gentle warm-up',
      timeLimit: 240,
      painter: 'paintHarborDawn',
      differences: [
        { x: 104, y: 92, r: 44, label: 'the sun blushed coral' },
        { x: 228, y: 132, r: 34, label: 'a gull slipped away' },
        { x: 478, y: 236, r: 40, label: 'the lighthouse stripe turned teal' },
        { x: 478, y: 108, r: 30, label: 'the pennant changed colour' },
        { x: 292, y: 318, r: 42, label: 'the sail turned mint' },
        { x: 48, y: 322, r: 34, label: 'a cottage window went dark' },
        { x: 92, y: 492, r: 40, label: 'one crate vanished from the dock' }
      ]
    },
    {
      id: 'market',
      name: 'Night Market',
      subtitle: 'Scene 2 · lanterns and small print',
      timeLimit: 210,
      painter: 'paintNightMarket',
      differences: [
        { x: 512, y: 76, r: 36, label: 'the moon turned its face' },
        { x: 300, y: 128, r: 46, label: 'the sign now sells pie, not tea' },
        { x: 96, y: 196, r: 36, label: 'a lantern changed colour' },
        { x: 438, y: 92, r: 30, label: 'a string-light bulb went out' },
        { x: 300, y: 238, r: 44, label: 'the middle awning swapped stripes' },
        { x: 132, y: 404, r: 38, label: 'a preserve jar is missing' },
        { x: 486, y: 318, r: 40, label: 'the parasol turned plum' },
        { x: 470, y: 486, r: 38, label: 'the market cat wandered off' }
      ]
    },
    {
      id: 'greenhouse',
      name: 'The Greenhouse',
      subtitle: 'Scene 3 · leaves hide everything',
      timeLimit: 200,
      painter: 'paintGreenhouse',
      differences: [
        { x: 300, y: 104, r: 38, label: 'the clock lost an hour' },
        { x: 498, y: 150, r: 40, label: 'one glass pane tinted amber' },
        { x: 168, y: 150, r: 38, label: 'a hanging pot is gone' },
        { x: 436, y: 196, r: 34, label: 'the butterfly flew off' },
        { x: 356, y: 312, r: 30, label: 'a bee left the blossom' },
        { x: 138, y: 386, r: 40, label: 'the big bloom turned violet' },
        { x: 112, y: 492, r: 40, label: 'the flowerpot lost its stripes' },
        { x: 478, y: 482, r: 42, label: 'the watering can turned red' }
      ]
    },
    {
      id: 'cabin',
      name: 'Alpine Cabin',
      subtitle: 'Scene 4 · snow keeps secrets',
      timeLimit: 180,
      painter: 'paintAlpineCabin',
      differences: [
        { x: 92, y: 78, r: 32, label: 'the brightest star faded' },
        { x: 514, y: 84, r: 36, label: 'the moon thinned to a sliver' },
        { x: 392, y: 158, r: 38, label: 'a puff of chimney smoke is missing' },
        { x: 268, y: 342, r: 36, label: 'a cabin window went dark' },
        { x: 352, y: 404, r: 34, label: 'the door wreath vanished' },
        { x: 128, y: 438, r: 40, label: 'the snowman changed scarves' },
        { x: 528, y: 378, r: 40, label: 'a pine tree is missing' },
        { x: 452, y: 470, r: 38, label: 'the skis changed colour' },
        { x: 196, y: 512, r: 40, label: 'a fence post is gone' }
      ]
    },
    {
      id: 'library',
      name: 'Clockwork Library',
      subtitle: 'Scene 5 · the atelier masterwork',
      timeLimit: 165,
      painter: 'paintClockworkLibrary',
      differences: [
        { x: 300, y: 118, r: 42, label: 'the great clock tells another time' },
        { x: 96, y: 196, r: 34, label: 'a book spine changed colour' },
        { x: 496, y: 268, r: 34, label: 'a book left a gap on the shelf' },
        { x: 300, y: 286, r: 44, label: 'the globe redrew a continent' },
        { x: 118, y: 386, r: 40, label: 'the lamp shade turned green' },
        { x: 472, y: 402, r: 36, label: 'one candle was snuffed' },
        { x: 300, y: 478, r: 44, label: 'the rug diamond changed colour' },
        { x: 188, y: 470, r: 38, label: 'the library cat slipped away' },
        { x: 420, y: 180, r: 34, label: 'a ladder rung is missing' },
        { x: 300, y: 196, r: 30, label: 'the window star became a moon' }
      ]
    }
  ];

  PL.DIFFICULTIES = [
    { id: 'cozy', name: 'Cozy', timeScale: 1.5, hintCost: 40, tolerance: 14 },
    { id: 'standard', name: 'Standard', timeScale: 1.0, hintCost: 75, tolerance: 8 },
    { id: 'expert', name: 'Expert', timeScale: 0.65, hintCost: 120, tolerance: 3 }
  ];

  // Deterministic little generator so both panels share identical texture
  // grain, stars and speckles; only the listed differences may diverge.
  PL.seededRandom = function (seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  // The daily seed picks one scene and, on some days, mirrors which side is
  // the twin, so the same calendar day always deals the same puzzle.
  PL.dailyPuzzle = function (date) {
    var day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    var rng = PL.seededRandom(day * 2654435761);
    return {
      sceneIndex: Math.floor(rng() * PL.SCENES.length),
      twinOnLeft: rng() > 0.5,
      seed: day
    };
  };
})();
