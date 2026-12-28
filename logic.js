/*
  3AXIS Edu sums: no page access, so tests/logic.test.js can check them in Node.
  script.js uses them as window.Axis3.
*/

(function () {
  'use strict';

  /* ---------- Checking the "Work it out" answers ---------- */

  // The first range that holds the answer picks the message
  var QUESTIONS = {
    drive: {
      example: '2.4',
      ranges: [
        [1.55, 1.60, 'Correct. The wall is 2.06 m away, so the robot can drive 1.56 m.'],
        [2.05, 2.10, 'Close. That is the distance to the wall. Now leave the 50 cm gap.'],
        [3.59, 3.64, 'Close. The sound went there and back, so halve the trip first.'],
        [4.09, 4.14, 'That is the whole trip, there and back. Halve it, then leave the 50 cm gap.'],
        [154, 157, 'Right idea, but that is in centimetres. Give your answer in metres.']
      ],
      otherwise: 'Not quite. Find the distance to the wall first, then leave the 50 cm gap.'
    },
    readings: {
      example: '25',
      ranges: [
        [16, 16, 'Correct. Sixteen readings make the average four times more precise.'],
        [4, 4, 'Close. That is √N. Square it to get N.'],
        [2, 2, 'Check the direction: √N is 4, so square it instead of taking the root.']
      ],
      otherwise: 'Not quite. Set 6 ÷ √N equal to 1.5, then solve for N.'
    }
  };

  function checkAnswer(question, text) {
    var q = QUESTIONS[question];
    var answer = text.trim().replace(',', '.');
    if (answer === '') return 'Type your answer first.';
    // Number() alone would also accept "0x10" and "1.6e1"
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(answer)) return 'Use a number only, for example ' + q.example + '.';

    var value = Number(answer);
    var match = q.ranges.find(function (range) {
      return value >= range[0] && value <= range[1];
    });
    return match ? match[2] : q.otherwise;
  }

  /* ---------- Exports ---------- */

  var Axis3 = { checkAnswer: checkAnswer };
  if (typeof window !== 'undefined') window.Axis3 = Axis3;
  if (typeof module !== 'undefined') module.exports = Axis3;
})();
