/*
  3AXIS Edu scripts
  - Shows the level's drawing and "Video coming soon" when a video file is missing.
  - Runs the phone menu and checks the "Work it out" answers.
  - Runs the two demos on interactive.html.
  No libraries, so everything works offline.
*/
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function $(id) {
    return document.getElementById(id);
  }

  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    Object.keys(attrs).forEach(function (key) {
      el.setAttribute(key, attrs[key]);
    });
    return el;
  }

  /* ---------- Phone menu ---------- */

  initMenu();

  function initMenu() {
    var button = document.querySelector('.menu-btn');
    var nav = $('site-nav');
    if (!button || !nav) return;

    function setOpen(open) {
      button.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    }

    button.addEventListener('click', function () {
      setOpen(button.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        button.focus();
      }
    });
  }

  /* ---------- "Work it out" questions ---------- */

  document.querySelectorAll('.calc').forEach(initQuestion);

  function initQuestion(section) {
    var input = section.querySelector('#calc-answer');
    var result = section.querySelector('#calc-result');

    function check() {
      result.textContent = window.Axis3.checkAnswer(section.dataset.question, input.value);
    }

    section.querySelector('.calc-check').addEventListener('click', check);
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') check();
    });
    input.addEventListener('input', function () {
      result.textContent = '';
    });
  }

  /* ---------- Missing video fallback ---------- */

  document.querySelectorAll('.video-frame video').forEach(function (video) {
    var source = video.querySelector('source');
    if (!source) return;

    var replaced = false;

    function showMissing() {
      if (replaced) return;
      replaced = true;

      var picture = document.createElement('img');
      picture.src = video.getAttribute('poster');
      picture.alt = '';
      picture.width = video.width;
      picture.height = video.height;

      var note = document.createElement('p');
      note.className = 'video-missing';
      note.setAttribute('role', 'status');
      note.textContent = 'Video coming soon';

      video.replaceWith(picture, note);
    }

    source.addEventListener('error', showMissing);
    if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      showMissing();
    }
  });

  /* ---------- Demo 1: ping the wall ---------- */

  if ($('distance-range')) {
    initPingDemo();
  }

  function initPingDemo() {
    var SPEED_OF_SOUND = 343; // m/s, dry air at about 20 °C
    var MIN_CM = 10;
    var MAX_CM = 300;
    var WALL_X_NEAR = 130; // SVG x of the wall face at MIN_CM
    var WALL_X_FAR = 565; // SVG x of the wall face at MAX_CM
    var SENSOR_X = 102; // SVG x of the sensor face

    var range = $('distance-range');
    var output = $('distance-value');
    var wall = $('ping-wall');
    var measureLine = $('measure-line');
    var measureTick = $('measure-tick');
    var measureLabel = $('measure-label');
    var pulse = $('ping-pulse');
    var button = $('ping-btn');
    var status = $('ping-status');
    var outDistance = $('ping-distance');
    var outTime = $('ping-time');
    var outCalc = $('ping-calc');

    var busy = false;

    function wallX(cm) {
      return WALL_X_NEAR + ((cm - MIN_CM) / (MAX_CM - MIN_CM)) * (WALL_X_FAR - WALL_X_NEAR);
    }

    // Round-trip echo time in milliseconds
    function echoMs(cm) {
      return ((2 * cm) / 100 / SPEED_OF_SOUND) * 1000;
    }

    function update() {
      var cm = Number(range.value);
      var x = wallX(cm);
      var ms = echoMs(cm);

      wall.setAttribute('x', x);
      measureLine.setAttribute('x2', x);
      measureTick.setAttribute('x1', x);
      measureTick.setAttribute('x2', x);
      measureLabel.setAttribute('x', (SENSOR_X + x) / 2);
      measureLabel.textContent = cm + ' cm';

      output.textContent = cm + ' cm';
      outDistance.textContent = cm + ' cm';
      outTime.textContent = ms.toFixed(2) + ' ms';
      outCalc.textContent = '343 × ' + ms.toFixed(2) + ' ms ÷ 2';
    }

    function report(cm, ms) {
      status.textContent =
        'Echo heard after ' + ms.toFixed(2) + ' ms. ' +
        '343 m/s × ' + (ms / 1000).toFixed(5) + ' s ÷ 2 = ' +
        (cm / 100).toFixed(2) + ' m, so the wall is ' + cm + ' cm away.';
    }

    function ping() {
      if (busy) return;

      var cm = Number(range.value);
      var ms = echoMs(cm);

      if (reduceMotion) {
        report(cm, ms);
        return;
      }

      busy = true;
      button.textContent = 'Listening...';
      status.textContent = 'Ping sent. Listening for the echo...';

      var startX = SENSOR_X + 6;
      var endX = wallX(cm) - 5;
      // Slowed down so it can be seen: a real 1 m echo takes under 6 ms.
      var duration = Math.max(600, ms * 120);
      var startTime = null;

      pulse.setAttribute('visibility', 'visible');

      function frame(now) {
        if (startTime === null) startTime = now;
        var progress = (now - startTime) / duration;

        if (progress >= 1) {
          pulse.setAttribute('visibility', 'hidden');
          pulse.setAttribute('class', 'svg-ping');
          button.textContent = 'Send a ping';
          busy = false;
          report(cm, ms);
          return;
        }

        var goingOut = progress < 0.5;
        var t = goingOut ? progress / 0.5 : (1 - progress) / 0.5;
        var x = startX + (endX - startX) * t;

        pulse.setAttribute('transform', 'translate(' + x + ' 120)' + (goingOut ? '' : ' scale(-1 1)'));
        pulse.setAttribute('class', goingOut ? 'svg-ping' : 'svg-echo');
        requestAnimationFrame(frame);
      }

      requestAnimationFrame(frame);
    }

    range.addEventListener('input', function () {
      update();
      status.textContent = '';
    });
    button.addEventListener('click', ping);
    update();
  }

  /* ---------- Demo 2: noisy readings ---------- */

  if ($('sigma-range')) {
    initNoiseDemo();
  }

  function initNoiseDemo() {
    var TRUE_CM = 100;
    var AXIS_MIN = 60;
    var AXIS_MAX = 140;
    var X_LEFT = 40;
    var X_RIGHT = 560;
    var AXIS_Y = 190;
    var MAX_READINGS = 200;

    var sigmaRange = $('sigma-range');
    var sigmaOut = $('sigma-value');
    var dots = $('noise-dots');
    var meanLine = $('noise-mean');
    var emptyNote = $('noise-empty');
    var status = $('noise-status');
    var takeOne = $('take-one');
    var takeTen = $('take-ten');
    var clearBtn = $('clear-readings');
    var outCount = $('noise-count');
    var outLatest = $('noise-latest');
    var outAvg = $('noise-avg');
    var outExpected = $('noise-expected');

    var readings = [];

    function xOf(cm) {
      var clamped = Math.min(AXIS_MAX, Math.max(AXIS_MIN, cm));
      return X_LEFT + ((clamped - AXIS_MIN) / (AXIS_MAX - AXIS_MIN)) * (X_RIGHT - X_LEFT);
    }

    // Standard normal random number (Box-Muller)
    function gaussian() {
      var u = 0;
      var v = 0;
      while (u === 0) u = Math.random();
      while (v === 0) v = Math.random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }

    function drawAxis() {
      var axis = $('noise-axis');
      axis.appendChild(svgEl('line', { class: 'svg-axis', x1: X_LEFT, y1: AXIS_Y, x2: X_RIGHT, y2: AXIS_Y }));
      for (var cm = AXIS_MIN; cm <= AXIS_MAX; cm += 10) {
        var x = xOf(cm);
        axis.appendChild(svgEl('line', { class: 'svg-axis', x1: x, y1: AXIS_Y, x2: x, y2: AXIS_Y + 6 }));
        var label = svgEl('text', { class: 'svg-label', x: x, y: AXIS_Y + 24, 'text-anchor': 'middle' });
        label.textContent = cm;
        axis.appendChild(label);
      }
      var unit = svgEl('text', { class: 'svg-label', x: X_RIGHT, y: AXIS_Y - 8, 'text-anchor': 'end' });
      unit.textContent = 'cm';
      axis.appendChild(unit);
    }

    function render() {
      var n = readings.length;
      var sigma = Number(sigmaRange.value);

      while (dots.firstChild) dots.removeChild(dots.firstChild);

      readings.forEach(function (value, i) {
        dots.appendChild(svgEl('circle', {
          class: 'svg-dot',
          cx: xOf(value),
          cy: 40 + ((i * 53) % 140),
          r: 5
        }));
      });

      outCount.textContent = n;
      emptyNote.hidden = n > 0;
      clearBtn.disabled = n === 0;

      if (n === 0) {
        meanLine.setAttribute('visibility', 'hidden');
        outLatest.textContent = 'none';
        outAvg.textContent = 'none';
        outExpected.textContent = 'none';
        return;
      }

      var sum = readings.reduce(function (a, b) { return a + b; }, 0);
      var avg = sum / n;
      var mx = xOf(avg);

      meanLine.setAttribute('x1', mx);
      meanLine.setAttribute('x2', mx);
      meanLine.setAttribute('visibility', 'visible');

      outLatest.textContent = readings[n - 1].toFixed(1) + ' cm';
      outAvg.textContent = avg.toFixed(1) + ' cm';
      outExpected.textContent = '± ' + (sigma / Math.sqrt(n)).toFixed(1) + ' cm';

      var message = 'Average of ' + n + (n === 1 ? ' reading' : ' readings') + ' is ' +
        avg.toFixed(1) + ' cm, which is ' + Math.abs(avg - TRUE_CM).toFixed(1) +
        ' cm from the true distance.';
      if (n === MAX_READINGS) {
        message += ' Showing the latest ' + MAX_READINGS + ' readings.';
      }
      status.textContent = message;
    }

    function take(count) {
      var sigma = Number(sigmaRange.value);
      for (var i = 0; i < count; i++) {
        readings.push(TRUE_CM + sigma * gaussian());
      }
      if (readings.length > MAX_READINGS) {
        readings = readings.slice(-MAX_READINGS);
      }
      render();
    }

    sigmaRange.addEventListener('input', function () {
      sigmaOut.textContent = sigmaRange.value + ' cm';
      if (readings.length) {
        // Old readings used the previous noise level, so they no longer match σ
        readings = [];
        render();
        status.textContent = '';
      }
    });

    takeOne.addEventListener('click', function () { take(1); });
    takeTen.addEventListener('click', function () { take(10); });
    clearBtn.addEventListener('click', function () {
      readings = [];
      render();
      status.textContent = 'Readings cleared.';
      takeOne.focus(); // the Clear button is now disabled, so keep keyboard focus in the demo
    });

    drawAxis();
    render();
  }
})();
