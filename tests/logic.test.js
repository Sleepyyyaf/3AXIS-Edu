'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkAnswer } = require('../logic.js');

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
