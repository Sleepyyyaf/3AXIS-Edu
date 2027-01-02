/*
  3AXIS Edu sums: no page access, so they can be checked in Node.
  script.js uses them as window.Axis3.
*/

(function () {
  'use strict';

  // A space that can't break, so a phone never puts "6" and "ms" on different lines
  function keepUnits(text) {
    return text.replace(/(\d) (cm|ms|m)\b/g, '$1\u00a0$2');
  }

  /* ---------- Lab 1: the echo ---------- */

  var SPEED_OF_SOUND = 343; // m/s in air at about 20 °C

  // Time for the sound to reach the wall and come back, in milliseconds
  function echoMs(cm) {
    return 2 * cm / 100 / SPEED_OF_SOUND * 1000;
  }

  // How long the slowed-down animation takes, in milliseconds
  function tripMs(cm) {
    return 1000 + 6 * cm;
  }

  /* ---------- Lab 2: noisy readings ---------- */

  var MAX_READINGS = 200;

  // Returns a new list with `count` more readings around cm, spread by sigma
  function takeReadings(old, count, cm, sigma, random) {
    random = random || Math.random;
    var fresh = [];
    for (var i = 0; i < count; i++) {
      // Box-Muller. 1 - random() is never 0, so the logarithm is always finite.
      var z = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
      fresh.push(cm + sigma * z);
    }
    return old.concat(fresh).slice(-MAX_READINGS);
  }

  function average(readings) {
    if (readings.length === 0) return null;
    return readings.reduce(function (sum, value) { return sum + value; }, 0) / readings.length;
  }

  // The average after each reading, for the line on the chart
  function runningAverage(readings) {
    var sum = 0;
    return readings.map(function (value, i) {
      sum += value;
      return sum / (i + 1);
    });
  }

  // How many readings the chart has room for, so its four marks are round numbers
  function chartRoom(n) {
    return [20, 40, 100, 200].find(function (room) { return n <= room; }) || MAX_READINGS;
  }

  // Standard deviation of the average of n readings
  function giveOrTake(sigma, n) {
    return sigma / Math.sqrt(n);
  }

  // The close-up ruler shows 40 cm either side of the wall
  var RULER_HALF = 40;

  function rulerOffset(value, cm) {
    return Math.max(-RULER_HALF, Math.min(RULER_HALF, value - cm));
  }

  // Marks below 0 cm are null, because a distance can't be negative
  function rulerMarks(cm) {
    return [-40, -20, 0, 20, 40].map(function (offset) {
      return cm + offset < 0 ? null : cm + offset;
    });
  }

  /* ---------- Lab drawing sizes ---------- */

  var FACE_X = 245; // front of the robot's face, where the sound starts

  var GEO = {
    wide: {
      width: 1280, perCm: 2.9, waveRef: 200, gap: 38, widths: [26, 15, 8],
      labelMin: 110, labelMax: 1120, dotMax: 1268, rulerMid: 576, rulerPerCm: 13.4
    },
    narrow: {
      width: 640, perCm: 1.15, waveRef: 130, gap: 24, widths: [18, 11, 6],
      labelMin: 90, labelMax: 500, dotMax: 628, rulerMid: 320, rulerPerCm: 7.1
    }
  };

  // Where a reading is drawn. It never covers the robot or leaves the picture.
  function sceneX(geo, cm) {
    return Math.max(FACE_X, Math.min(geo.dotMax, FACE_X + cm * geo.perCm));
  }

  var OUT_SHARE = 0.46; // part of the animation spent going out, and again coming back

  /*
    The moving signal at progress p (0 to 1).
    ping: how far the sound has gone from the robot's face
    echo: how far the echo has gone from the point behind the wall it seems to come from
    dent: how far the wall is pushed in; hear: progress of the ring at the robot's ear
  */
  function signalAt(p, cm, geo) {
    var gapToWall = cm * geo.perCm;
    var k = Math.min(1, gapToWall / geo.waveRef);
    var trip = gapToWall + 2 * geo.gap * k;
    var hit = OUT_SHARE * gapToWall / trip;
    var heard = OUT_SHARE + hit;
    var sinceHit = (p - hit) * tripMs(cm) / 1000;
    var out = p < OUT_SHARE;

    return {
      phase: out ? 'out' : 'back',
      ping: out ? p / OUT_SHARE * trip : 0,
      echo: out ? 0 : gapToWall + (p - OUT_SHARE) / OUT_SHARE * trip,
      dent: sinceHit > 0 ? 26 * k * Math.exp(-5 * sinceHit) * Math.sin(18 * sinceHit) : 0,
      hear: p > heard ? (p - heard) / (1 - heard) : 0
    };
  }

  // #noise-demo is the old address of Lab 2
  function labFromHash(hash) {
    if (hash === '#echo') return 1;
    if (hash === '#noise' || hash === '#noise-demo') return 2;
    return null;
  }

  /* ---------- Exports ---------- */

  var Axis3 = {
    keepUnits: keepUnits,
    echoMs: echoMs,
    tripMs: tripMs,
    MAX_READINGS: MAX_READINGS,
    takeReadings: takeReadings,
    average: average,
    runningAverage: runningAverage,
    chartRoom: chartRoom,
    giveOrTake: giveOrTake,
    rulerOffset: rulerOffset,
    rulerMarks: rulerMarks,
    FACE_X: FACE_X,
    GEO: GEO,
    sceneX: sceneX,
    signalAt: signalAt,
    labFromHash: labFromHash
  };
  if (typeof window !== 'undefined') window.Axis3 = Axis3;
  if (typeof module !== 'undefined') module.exports = Axis3;
})();
