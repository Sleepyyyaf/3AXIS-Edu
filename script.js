/*
  3AXIS Edu scripts
  - Links to YouTube from the level's drawing when a page is opened as a file.
  - Runs the phone menu and runs the "Work it out" questions.
  - Runs the two experiments on interactive.html. The sums are in logic.js.
  No libraries, so everything except the videos works offline.
*/
(function () {
  'use strict';

  function $(id) {
    return document.getElementById(id);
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

  document.querySelectorAll('.quiz').forEach(initQuiz);

  // Without this script the questions show in one list, each with its answer
  function initQuiz(quiz) {
    var questions = Array.from(quiz.querySelectorAll('.quiz-question'));
    var score = 0;

    function make(tag, text) {
      var el = document.createElement(tag);
      if (text) el.textContent = text;
      return el;
    }

    function makeButton(text, onClick) {
      var button = make('button', text);
      button.type = 'button';
      button.addEventListener('click', onClick);
      return button;
    }

    /* The line above the question: place, score and progress bar */
    var top = make('div');
    top.className = 'quiz-top';
    var place = make('span');
    var points = make('span');
    top.append(place, points);

    var bar = make('div');
    bar.className = 'quiz-bar';
    bar.setAttribute('aria-hidden', 'true');
    questions.forEach(function () { bar.append(make('span')); });
    questions[0].before(top, bar);

    /* The last screen */
    var end = make('div');
    end.className = 'quiz-end';
    var endTitle = make('h3');
    endTitle.tabIndex = -1;
    var again = makeButton('Start again', function () {
      score = 0;
      resets.forEach(function (reset) { reset(); });
      show(0);
      questions[0].querySelector('h3').focus();
    });
    again.className = 'btn';
    end.append(endTitle, again);
    quiz.append(end);

    // index is a question, or questions.length for the last screen
    function show(index) {
      var finished = index === questions.length;
      questions.forEach(function (question, i) { question.hidden = i !== index; });
      end.hidden = !finished;
      place.textContent = finished ? 'Finished' : 'Question ' + (index + 1) + ' of ' + questions.length;
      points.textContent = 'Score ' + score;
      endTitle.textContent = 'You got ' + score + ' of ' + questions.length + ' right first time.';
      Array.from(bar.children).forEach(function (part, i) {
        part.toggleAttribute('data-on', i <= index);
      });
    }

    // Each call returns a function that puts the question back to unanswered
    var resets = questions.map(function (question, index) {
      var title = question.querySelector('h3');
      var working = question.querySelector('details');
      var result = make('p');
      result.className = 'quiz-result';
      result.setAttribute('role', 'status');
      var last = index === questions.length - 1;
      var next = makeButton(last ? 'See my score' : 'Next question', function () {
        show(index + 1);
        // This button is now hidden, so move on to the new heading
        (last ? endTitle : questions[index + 1].querySelector('h3')).focus();
      });
      next.className = 'btn';
      title.tabIndex = -1;

      var buttons = Array.from(question.querySelectorAll('.quiz-options li')).map(function (option) {
        var button = makeButton('', function () { pick(option, button); });
        button.className = 'quiz-option';
        var text = make('span');
        text.append.apply(text, option.childNodes);
        button.append(text);
        option.append(button);
        return button;
      });
      question.append(result, working, next);

      function pick(option, button) {
        if (button.getAttribute('aria-disabled') === 'true') return;
        var right = option.hasAttribute('data-right');
        var firstTry = !question.querySelector('[data-mark]');
        button.dataset.mark = right ? 'right' : 'wrong';
        button.setAttribute('aria-disabled', 'true');
        result.textContent = window.Axis3.keepUnits(option.dataset.say);
        if (!right) return;

        if (firstTry) score += 1;
        points.textContent = 'Score ' + score;
        buttons.forEach(function (other) { other.setAttribute('aria-disabled', 'true'); });
        working.hidden = false;
        next.hidden = false;
      }

      function reset() {
        buttons.forEach(function (button) {
          button.removeAttribute('aria-disabled');
          button.removeAttribute('data-mark');
        });
        result.textContent = '';
        working.open = false;
        working.hidden = true;
        next.hidden = true;
      }

      reset();
      return reset;
    });

    show(0);
  }

  /* ---------- Videos without a web server ---------- */

  // YouTube's player shows an error on pages opened as files (file://),
  // so there the level's drawing links to the video instead.
  if (location.protocol === 'file:') {
    document.querySelectorAll('.video-frame iframe').forEach(function (player) {
      var link = document.createElement('a');
      link.className = 'video-link';
      link.href = 'https://www.youtube.com/watch?v=' + player.src.split('/embed/')[1];

      var picture = document.createElement('img');
      picture.src = player.dataset.poster;
      picture.alt = player.title;
      picture.width = player.width;
      picture.height = player.height;

      var label = document.createElement('span');
      label.textContent = 'Watch on YouTube';

      link.append(picture, label);
      player.replaceWith(link);
    });
  }

  /* ---------- The Lab ---------- */

  if ($('stage')) initLab();

  function initLab() {
    var lab = window.Axis3;
    var Y = 193.6; // height of the robot's eyes, where the sound travels
    var FLOOR = 386;
    var MARKS = [-40, -20, 0, 20, 40];
    var AUTO_PAUSE = 2000; // ms between auto pings, long enough to read the result
    var AUTO_SETTLE = 400; // ms after the wall stops moving before the next auto ping

    var narrow = window.matchMedia('(max-width: 899px)');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var dist = $('dist');
    var sigma = $('sigma');
    var radios = [$('lab-echo'), $('lab-noise')];
    var status = $('lab-status');
    var frameId = 0;
    var statusTimer = 0;
    var autoTimer = 0;
    var spokenCm = null; // the last distance auto ping read out

    // p is the progress of a ping from 0 to 1, or null when nothing moves.
    // intro marks the ping that plays by itself and locks nothing.
    // auto is true while pings repeat. The controls stay open so the wall can move.
    // picked is the reading the pointer is on in the chart, counted from 1.
    var state = { lab: 1, cm: 100, sigma: 8, readings: [], p: null, intro: false, auto: false, picked: null };

    /* ----- Small helpers ----- */

    function setText(id, text) {
      var el = $(id);
      text = lab.keepUnits(text);
      if (el.textContent !== text) el.textContent = text;
    }

    function draw(id, attrs) {
      var el = $(id);
      Object.keys(attrs).forEach(function (key) {
        var value = String(attrs[key]);
        if (el.getAttribute(key) !== value) el.setAttribute(key, value);
      });
    }

    function round(n) {
      return n.toFixed(1);
    }

    // Read out by screen readers. The short wait makes a repeated result count as new.
    function announce(text) {
      clearTimeout(statusTimer);
      status.textContent = '';
      if (text) statusTimer = setTimeout(function () { status.textContent = text; }, 60);
    }

    function locked() {
      return state.p !== null && !state.intro && !state.auto;
    }

    /* ----- Shapes ----- */

    // Part of a circle around cx, bulging right (dir 1) or left (dir -1)
    function arc(cx, r, dir) {
      if (r < 6) return '';
      var angle = Math.min(0.75, Math.asin(Math.min(1, 104 / r)));
      var x = round(cx + dir * r * Math.cos(angle));
      var dy = r * Math.sin(angle);
      return 'M' + x + ' ' + round(Y - dy) + 'A' + round(r) + ' ' + round(r) + ' 0 0 ' +
        (dir > 0 ? 1 : 0) + ' ' + x + ' ' + round(Y + dy);
    }

    // Straight bar from x0 to x1, with an arrow head at x1 when it is finished
    function bar(x0, x1, y, m, head) {
      if (Math.abs(x1 - x0) < 2) return '';
      var neck = head ? x1 - Math.sign(x1 - x0) * 24 * m : x1;
      var tip = head
        ? 'V' + round(y - 16 * m) + 'L' + round(x1) + ' ' + round(y) + 'L' + round(neck) + ' ' + round(y + 16 * m)
        : '';
      return 'M' + round(x0) + ' ' + round(y - 5 * m) + 'H' + round(neck) + tip +
        'V' + round(y + 5 * m) + 'H' + round(x0) + 'Z';
    }

    function dot(x, y) {
      return 'M' + round(x - 8) + ' ' + y + 'a8 8 0 1 0 16 0a8 8 0 1 0 -16 0';
    }

    /* ----- Drawing ----- */

    function render() {
      var geo = narrow.matches ? lab.GEO.narrow : lab.GEO.wide;
      var noise = state.lab === 2;
      var avg = lab.average(state.readings);

      drawControls(noise);
      drawScene(geo, noise);
      drawReadings(geo, noise ? avg : null);
      if (noise) {
        drawRuler(geo, avg);
        drawChart(geo === lab.GEO.narrow);
      }

      var result = resultText(avg);
      setText('result-big', result.big);
      setText('result-say', result.say);
    }

    function drawControls(noise) {
      var lock = locked();

      document.querySelectorAll('[data-lab]').forEach(function (el) {
        el.hidden = el.dataset.lab !== String(state.lab);
      });
      radios[0].checked = !noise;
      radios[1].checked = noise;
      setText('dist-out', state.cm + ' cm');
      setText('sigma-out', state.sigma + ' cm');
      setText('ping-btn', lock ? 'Listening' : 'Send a ping');
      $('clear-readings').disabled = state.readings.length === 0;
      radios.concat(dist, $('ping-btn')).forEach(function (el) {
        if (lock || (state.auto && el === $('ping-btn'))) el.setAttribute('aria-disabled', 'true');
        else el.removeAttribute('aria-disabled');
      });
      setText('auto-btn', state.auto ? 'Stop auto ping' : 'Start auto ping');
      $('auto-btn').hidden = reduceMotion.matches; // nothing would move, so nothing to repeat
    }

    function drawScene(geo, noise) {
      var face = lab.FACE_X;
      var gapToWall = state.cm * geo.perCm;
      var wall = face + gapToWall;
      var middle = round((face + wall) / 2);
      var moving = state.p !== null;
      var s = moving ? lab.signalAt(state.p, state.cm, geo) : { ping: 0, echo: 0, dent: 0, hear: 0 };

      draw('stage', {
        viewBox: '0 0 ' + geo.width + ' 420',
        'aria-label': 'Robot facing a wall ' + state.cm + ' cm away. ' +
          (noise ? 'Each dot is one reading.' : 'One arrow goes out to the wall and one comes back.')
      });
      draw('air-rect', { width: round(gapToWall - 5) });
      draw('wall', {
        d: 'M' + geo.width + ' 70H' + round(wall) + 'Q' + round(wall + 2 * s.dent) + ' ' + Y + ' ' +
          round(wall) + ' ' + FLOOR + 'H' + geo.width + 'Z',
        opacity: noise ? 0.35 : 1
      });

      // The moving signal: one bold arc with two thinner ones behind it
      var k = Math.min(1, gapToWall / geo.waveRef);
      geo.widths.forEach(function (width, i) {
        var behind = i * geo.gap * k;
        var stroke = round(width * Math.max(0.35, k));
        draw('ping-arc-' + (i + 1), { d: s.ping ? arc(face, s.ping - behind, 1) : '', 'stroke-width': stroke });
        draw('echo-arc-' + (i + 1), { d: s.echo ? arc(wall + gapToWall, s.echo - behind, -1) : '', 'stroke-width': stroke });
      });
      draw('hear', { r: round(12 + 26 * s.hear), opacity: s.hear ? round(1 - s.hear) : 0 });

      // Each arrow grows behind the signal, and both stay when it is done
      var m = Math.min(1, gapToWall / 130);
      var near = face + 14 * m;
      var far = wall - 12 * m;
      var outTo = s.ping ? Math.max(near, Math.min(far, face + s.ping)) : far;
      var backTo = near;
      if (moving) backTo = s.echo ? Math.min(far, Math.max(near, wall + gapToWall - s.echo)) : far;
      draw('arrow-out', { d: noise ? '' : bar(near, outTo, Y - 34, m, outTo === far), opacity: s.echo ? 0.3 : 1 });
      draw('arrow-back', { d: noise ? '' : bar(far, backTo, Y + 34, m, backTo === near) });

      var labels = !noise && !moving && gapToWall > geo.labelMin;
      draw('ping-label', { x: middle });
      draw('echo-label', { x: middle });
      setText('ping-label', labels ? 'Ping' : '');
      setText('echo-label', labels ? 'Echo' : '');

      draw('measure', {
        d: noise ? '' : 'M' + face + ' 50H' + round(wall) + 'M' + face + ' 38V62M' + round(wall) + ' 38V62'
      });
      if (!noise) {
        draw('measure-label', { x: middle });
        setText('measure-label', state.cm + ' cm');
      }
    }

    function drawReadings(geo, avg) {
      var some = avg !== null;
      draw('dots', {
        d: some ? state.readings.map(function (value, i) {
          return dot(lab.sceneX(geo, value), 92 + (i * 61) % 272);
        }).join('') : ''
      });
      draw('mean', { d: some ? 'M' + round(lab.sceneX(geo, avg)) + ' 56V' + FLOOR : '' });
      if (state.lab === 2) {
        draw('measure-label', { x: some ? round(Math.min(geo.labelMax, lab.sceneX(geo, avg))) : 0 });
        setText('measure-label', some ? 'average ' + round(avg) + ' cm' : '');
      }
    }

    function drawRuler(geo, avg) {
      var isNarrow = geo === lab.GEO.narrow;
      function x(offset) {
        return round(geo.rulerMid + offset * geo.rulerPerCm);
      }

      draw('ruler', { viewBox: isNarrow ? '0 0 640 150' : '0 0 1152 132' });
      draw('ruler-axis', {
        d: 'M' + x(-40) + ' 96H' + x(40) + MARKS.map(function (offset) { return 'M' + x(offset) + ' 96V104'; }).join('')
      });
      draw('ruler-wall', { d: 'M' + x(0) + ' 8V96' });
      draw('ruler-dots', {
        d: state.readings.map(function (value, i) {
          return dot(Number(x(lab.rulerOffset(value, state.cm))), 20 + (i * 29) % 62);
        }).join('')
      });
      draw('ruler-mean', { d: avg === null ? '' : 'M' + x(lab.rulerOffset(avg, state.cm)) + ' 4V96' });

      var marks = lab.rulerMarks(state.cm);
      Array.from($('ruler-marks').children).forEach(function (text, i) {
        text.setAttribute('x', x(MARKS[i]));
        text.setAttribute('y', isNarrow ? 140 : 124);
        text.textContent = marks[i] === null ? '' : marks[i];
      });
    }

    // Left to right is the order the readings were taken. Up and down is the same
    // 40 cm either side of the wall as the close-up.
    function chartShape(isNarrow) {
      var shape = isNarrow
        ? { width: 640, height: 440, left: 84, right: 604, top: 20, bottom: 380, text: 424 }
        : { width: 640, height: 330, left: 84, right: 604, top: 20, bottom: 272, text: 314 };
      var room = lab.chartRoom(state.readings.length);
      shape.room = room;
      shape.x = function (number) { return shape.left + (number - 0.5) / room * (shape.right - shape.left); };
      shape.y = function (value) {
        return (shape.top + shape.bottom) / 2 - lab.rulerOffset(value, state.cm) / 80 * (shape.bottom - shape.top);
      };
      return shape;
    }

    function drawChart(isNarrow) {
      var shape = chartShape(isNarrow);
      var readings = state.readings;
      var averages = lab.runningAverage(readings);
      var line = averages.length < 2 ? '' : 'M' + averages.map(function (value, i) {
        return round(shape.x(i + 1)) + ' ' + round(shape.y(value));
      }).join('L');

      draw('chart', { viewBox: '0 0 ' + shape.width + ' ' + shape.height });
      draw('chart-grid', {
        d: MARKS.map(function (offset) {
          return 'M' + shape.left + ' ' + round(shape.y(state.cm + offset)) + 'H' + shape.right;
        }).join('')
      });
      draw('chart-wall', { d: 'M' + shape.left + ' ' + round(shape.y(state.cm)) + 'H' + shape.right });
      draw('chart-dots', {
        d: readings.map(function (value, i) { return dot(shape.x(i + 1), round(shape.y(value))); }).join('')
      });
      draw('chart-edge', { d: line });
      draw('chart-average', { d: line });

      var marks = lab.rulerMarks(state.cm);
      Array.from($('chart-rows').children).forEach(function (text, i) {
        text.setAttribute('x', shape.left - 12);
        text.setAttribute('y', round(shape.y(state.cm + MARKS[i]) + 8));
        text.textContent = marks[i] === null ? '' : marks[i];
      });
      Array.from($('chart-cols').children).forEach(function (text, i) {
        var number = shape.room / 4 * (i + 1);
        text.setAttribute('x', round(shape.x(number)));
        text.setAttribute('y', shape.text);
        text.textContent = number;
      });

      // The reading under the pointer, or else the latest one
      var number = Math.min(state.picked || readings.length, readings.length);
      draw('chart-pick', { d: state.picked && number ? 'M' + round(shape.x(number)) + ' ' + shape.top + 'V' + shape.bottom : '' });
      draw('chart-dot', number
        ? { cx: round(shape.x(number)), cy: round(shape.y(readings[number - 1])), opacity: 1 }
        : { cx: 0, cy: 0, opacity: 0 });
      setText('chart-say', number
        ? 'Reading ' + number + ': ' + round(readings[number - 1]) + ' cm. Average so far: ' + round(averages[number - 1]) + ' cm.'
        : 'Take a reading to start the chart.');
    }

    function pickReading(event) {
      var shape = chartShape(narrow.matches);
      var box = $('chart').getBoundingClientRect();
      var x = (event.clientX - box.left) / box.width * shape.width;
      var number = Math.ceil((x - shape.left) / (shape.right - shape.left) * shape.room);
      state.picked = Math.max(1, Math.min(state.readings.length, number)) || null;
      drawChart(narrow.matches);
    }

    $('chart').addEventListener('pointermove', pickReading);
    $('chart').addEventListener('pointerdown', pickReading);
    $('chart').addEventListener('pointerleave', function () {
      state.picked = null;
      drawChart(narrow.matches);
    });

    function resultText(avg) {
      var n = state.readings.length;

      if (state.p !== null) {
        return {
          big: lab.signalAt(state.p, state.cm, lab.GEO.wide).phase === 'out' ? 'Ping going out' : 'Echo coming back',
          say: 'Slowed down so you can see it. A real echo from 1 m takes under 6 ms.'
        };
      }
      if (state.lab === 1) {
        var ms = lab.echoMs(state.cm);
        var metres = (state.cm / 100).toFixed(2) + ' m';
        return {
          big: metres + ' away',
          say: 'The echo took ' + ms.toFixed(2) + ' ms. Halve that, because the sound went there and back: 343 × ' +
            (ms / 1000).toFixed(5) + ' ÷ 2 = ' + metres + '.'
        };
      }
      if (avg === null) {
        return { big: 'No readings yet', say: 'Take some readings and watch the average settle on the wall.' };
      }
      return {
        big: round(avg) + ' cm, give or take ' + round(lab.giveOrTake(state.sigma, n)),
        say: 'The average of ' + n + (n === 1 ? ' reading' : ' readings') + '. The wall is really at ' + state.cm + ' cm.' +
          (n === lab.MAX_READINGS ? ' Keeping the latest ' + lab.MAX_READINGS + ' readings.' : '')
      };
    }

    function announceResult() {
      var result = resultText(lab.average(state.readings));
      announce(result.big + '. ' + result.say);
    }

    /* ----- The ping ----- */

    function stopPing() {
      cancelAnimationFrame(frameId);
      state.p = null;
      state.intro = false;
    }

    function ping(intro) {
      stopPing();
      if (reduceMotion.matches) {
        if (!intro) announceResult();
        render();
        return;
      }

      var start = null;
      state.p = 0;
      state.intro = intro;
      if (!intro) announce('');
      render();

      frameId = requestAnimationFrame(function frame(now) {
        if (start === null) start = now;
        state.p = (now - start) / lab.tripMs(state.cm);
        if (state.p < 1) {
          frameId = requestAnimationFrame(frame);
        } else {
          stopPing();
          if (state.auto) nextAuto();
          else if (!intro) announceResult();
        }
        render();
      });
    }

    $('ping-btn').addEventListener('click', function () {
      if (!locked() && !state.auto) ping(false);
    });

    /* ----- Auto ping ----- */

    function queueAuto(wait) {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(function () { ping(false); }, wait);
    }

    // Reads out a result only when the distance is new, so it doesn't repeat itself
    function nextAuto() {
      if (state.cm !== spokenCm) announceResult();
      spokenCm = state.cm;
      queueAuto(AUTO_PAUSE);
    }

    function stopAuto() {
      clearTimeout(autoTimer);
      state.auto = false;
    }

    $('auto-btn').addEventListener('click', function () {
      if (state.auto) {
        stopAuto();
        stopPing();
        render();
      } else {
        state.auto = true;
        spokenCm = null;
        ping(false);
      }
    });

    reduceMotion.addEventListener('change', function () {
      stopAuto();
      stopPing();
      render();
    });

    /* ----- Sliders and lab switch ----- */

    // Old readings used the previous distance and noise, so they no longer match
    function clearOldReadings() {
      state.readings = [];
      announce('');
    }

    dist.addEventListener('input', function () {
      if (locked()) {
        dist.value = state.cm;
        return;
      }
      stopPing();
      state.cm = Number(dist.value);
      if (state.auto) queueAuto(AUTO_SETTLE);
      clearOldReadings();
      render();
    });

    sigma.addEventListener('input', function () {
      state.sigma = Number(sigma.value);
      clearOldReadings();
      render();
    });

    function openLab(number) {
      stopAuto();
      stopPing();
      state.lab = number;
      announce('');
      render();
    }

    radios.forEach(function (radio) {
      // Cancelling the click also stops the arrow keys and keeps the old choice
      radio.addEventListener('click', function (event) {
        if (locked()) event.preventDefault();
      });
      radio.addEventListener('change', function () {
        openLab(Number(radio.value));
        // Keep the address in step, so Back and Reload return to the same lab
        try {
          history.replaceState(null, '', radio.value === '1' ? '#echo' : '#noise');
        } catch (error) {
          // Some browsers refuse this for files opened from a folder. The lab still works.
        }
      });
    });

    /* ----- Readings ----- */

    function take(count) {
      state.readings = lab.takeReadings(state.readings, count, state.cm, state.sigma);
      render();
      announceResult();
    }

    $('take-one').addEventListener('click', function () { take(1); });
    $('take-ten').addEventListener('click', function () { take(10); });
    $('clear-readings').addEventListener('click', function () {
      state.readings = [];
      $('take-one').focus(); // Clear is about to be disabled, which would drop the focus
      render();
      announce('Readings cleared.');
    });

    /* ----- Starting, and coming back to the page ----- */

    // Browsers may put back old slider and radio values, so the page follows the inputs
    function readInputs() {
      var cm = Number(dist.value);
      var noise = Number(sigma.value);
      if (cm !== state.cm || noise !== state.sigma) state.readings = [];
      state.cm = cm;
      state.sigma = noise;
      state.lab = lab.labFromHash(location.hash) || (radios[1].checked ? 2 : 1);
      render();
    }

    window.addEventListener('hashchange', function () {
      var number = lab.labFromHash(location.hash);
      if (number) openLab(number);
    });

    window.addEventListener('pageshow', function (event) {
      if (event.persisted || state.p !== null) return; // nothing was reset
      readInputs();
      if (state.lab === 1) ping(true);
    });

    // A running ping carries on, because its progress doesn't depend on the drawing size
    narrow.addEventListener('change', render);

    readInputs();
  }
})();
