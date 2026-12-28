'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  checkAnswer, echoMs, tripMs, takeReadings, average, giveOrTake,
  rulerOffset, rulerMarks, GEO, sceneX, signalAt, labFromHash, keepUnits,
} = require('../logic.js');

/* ---------- Checking answers ---------- */

const drive = {
  '': 'Type your answer first.',
  'abc': 'Use a number only, for example 2.4.',
  '1.56': 'Correct. The wall is 2.06 m away, so the robot can drive 1.56 m.',
  '2.06': 'Close. That is the distance to the wall. Now leave the 50 cm gap.',
  '3.62': 'Close. The sound went there and back, so halve the trip first.',
  '4.12': 'That is the whole trip, there and back. Halve it, then leave the 50 cm gap.',
  '156': 'Right idea, but that is in centimetres. Give your answer in metres.',
  '1.5': 'Not quite. Find the distance to the wall first, then leave the 50 cm gap.',
};
const readings = {
  '': 'Type your answer first.',
  'x': 'Use a number only, for example 25.',
  '16': 'Correct. Sixteen readings make the average four times more precise.',
  '4': 'Close. That is √N. Square it to get N.',
  '2': 'Check the direction: √N is 4, so square it instead of taking the root.',
  '15': 'Not quite. Set 6 ÷ √N equal to 1.5, then solve for N.',
};
for (const [question, cases] of Object.entries({ drive, readings })) {
  for (const [text, message] of Object.entries(cases)) {
    test(`${question}: "${text}"`, () => assert.equal(checkAnswer(question, text), message));
  }
}

test('drive accepts 1.55 to 1.60, spaces and a decimal comma', () => {
  for (const t of ['1.55', '1.6', '1.60', '1.558', ' 1.56 ', '1,56']) assert.match(checkAnswer('drive', t), /^Correct/, t);
  for (const t of ['1.54', '1.61']) assert.match(checkAnswer('drive', t), /^Not quite/, t);
});

test('only plain numbers count', () => {
  for (const t of ['0x10', '1.6e1', 'Infinity', '16 readings', '1,5,6', '.', '-']) {
    assert.match(checkAnswer('readings', t), /^Use a number only/, t);
  }
});

/* ---------- The Lab ---------- */

test('echo times from the spec', () => {
  assert.deepEqual([30, 100, 300].map((c) => echoMs(c).toFixed(2)), ['1.75', '5.83', '17.49']);
  assert.equal(tripMs(100), 1600);
});

test('readings are centred on the wall and capped at 200', () => {
  const many = takeReadings([], 150, 100, 8);
  const more = takeReadings(many, 100, 100, 8);
  assert.equal(more.length, 200);
  assert.deepEqual(more.slice(0, 100), many.slice(50));     // the oldest 50 are dropped
  assert.ok(Math.abs(average(more) - 100) < 4);             // 7 standard deviations
  assert.equal(many.length, 150);                           // the old list is not changed
});

test('random() returning 0 never breaks a reading', () => {
  assert.ok(takeReadings([], 1, 100, 8, () => 0).every(Number.isFinite));
});

test('average and spread', () => {
  assert.equal(average([]), null);
  assert.equal(average([90, 100, 125]), 105);
  assert.equal(giveOrTake(8, 10).toFixed(1), '2.5');
  assert.equal(giveOrTake(8, 40), giveOrTake(8, 10) / 2);
});

test('ruler', () => {
  assert.deepEqual(rulerMarks(100), [60, 80, 100, 120, 140]);
  assert.deepEqual(rulerMarks(30), [null, 10, 30, 50, 70]);
  assert.equal(rulerOffset(155, 100), 40);
});

test('negative readings are drawn at the robot but still counted', () => {
  assert.equal(sceneX(GEO.wide, -15), 245);
  assert.equal(sceneX(GEO.narrow, 360), 628);
  assert.equal(average([-15, 25]), 5);
});

test('the signal goes out, then comes back', () => {
  const out = signalAt(0.23, 100, GEO.wide), back = signalAt(0.98, 100, GEO.wide);
  assert.deepEqual([out.phase, Math.round(out.ping), out.echo], ['out', 183, 0]);
  assert.equal(back.phase, 'back');
  assert.ok(back.ping === 0 && back.hear > 0.85 && back.hear < 0.92);
  assert.equal(signalAt(0.2, 100, GEO.wide).dent, 0);       // the wall is still before the ping arrives
});

test('links open the right lab', () => {
  assert.deepEqual(['#echo', '#noise', '#noise-demo', '', '#main'].map(labFromHash), [1, 2, 2, null, null]);
});

test('keepUnits joins a number to its unit and leaves other spaces alone', () => {
  assert.equal(keepUnits('from 1 m takes under 6 ms, at 100 cm'), 'from 1\u00a0m takes under 6\u00a0ms, at 100\u00a0cm');
  assert.equal(keepUnits('average of 10 readings, 2 metres'), 'average of 10 readings, 2 metres');
});
