# Two-Ink Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the look of the 3AXIS Edu site in the approved slate-and-coral design, with a two-part Lab and two checkable calculation questions, without losing any lesson content.

**Architecture:** Seven static HTML pages share one rewritten `style.css`. A new `logic.js` holds the sums and answer checking with no page access, so Node can test it. `script.js` does everything that touches the page: menu, missing videos, answer boxes and the Lab. Drawings are inline SVG copied from the saved mockups.

**Tech Stack:** HTML, CSS, plain JavaScript (classic scripts, not modules, because modules don't load from a folder). Tests use Node's built-in `node:test`; there is nothing to install.

**Spec:** `docs/superpowers/specs/2026-12-28-two-ink-redesign-design.md`

**Mockups:** `docs/superpowers/mockups/`. Open them in a browser. They are the source for sizes, spacing and SVG drawings, written as inline styles. They load fonts from the internet and use shortened text, so never copy their `<head>` or scripts whole.

| Mockup | For |
|---|---|
| `home.html`, `home-phone.html` | `index.html`, and its narrow scene |
| `videos.html` | `videos.html` |
| `level1.html`, `level2.html`, `level3.html` | `video1.html`, `video2.html`, `video3.html` |
| `lab.html`, `lab-phone.html` | `interactive.html`, wide and narrow drawing |
| `reflection.html` | `reflection.html` |
| `logo.svg`, `poster1.svg` to `poster3.svg` | Finished drawings to copy into `assets/images/` |

## Global Constraints

- No libraries, no build step, no request to another host. Every page opens by double-clicking it, with the internet off.
- File names stay: `index.html`, `videos.html`, `video1.html` to `video3.html`, `interactive.html`, `reflection.html`, `style.css`, `script.js`. Videos stay at `assets/video1.mp4` to `assets/video3.mp4`.
- Colours: slate `#4A5A78`, coral `#E9846A`, ink `#242B38`, white `#FFFFFF`, coral tint `#FCEEEA`, slate tint `#ECEFF5`, grey tint `#F3F4F7`, dark slate `#36445D`. Coral is never a text colour, never behind white text and never the only edge of a control.
- Fonts: Gabarito 700/800 (fallback Trebuchet MS), Atkinson Hyperlegible 400/700 (Verdana), STIX Two Text 500 (Cambria).
- Body text at least 17px, line height about 1.6, lines under 75 characters. Text in drawings at least 16px on screen.
- 6px radius on buttons and panels. No shadows, no gradients.
- One column below 760px. Nothing scrolls sideways at 320px. Touch areas at least 44px. Button labels stay on one line.
- Focus: 3px ink outline, white on dark areas.
- No em dashes in page text. No invented content. Roles, contributions, team reflection, lecturer's name and other sources stay as `<span class="placeholder">[...]</span>`.
- Team, in this order: Hanif, Xiyi, Nurzhaina.
- Keep the current pages' lesson text (lead, summary, key ideas, word list, objectives) unless a task names a change.
- The folder already has an uncommitted slider fix in `script.js`. It belongs to the owner. Don't revert it; Task 7 replaces that code and keeps its behaviour.
- Work on the branch `redesign-two-ink`. Never push.

## Review Focus

1. **Back button.** Browsers restore a slider or answer box to its old value. The label, drawing and result must match the restored value, not the default. (Task 7)
2. **Turning a phone or resizing during a ping.** The drawing switches between wide and narrow. The ping must finish and the controls must unlock. (Task 7)
3. **Readings below zero.** At 10 cm with noise 20, some readings are negative. Their dots stay in front of the robot, and their real values still count in the average. (Task 6)
4. **Text that JavaScript reads as a number.** `0x10` equals 16 to `Number()`, so it would be marked correct. It must say "Use a number only". (Task 5)
5. **JavaScript turned off.** The menu links show, and the Lab says it needs JavaScript instead of showing dead controls. (Tasks 2 and 7)

## Files

| File | Change | Responsibility |
|---|---|---|
| `style.css` | Rewrite | All styling, in sections: fonts, tokens, base, shared parts, then one section per page |
| `logic.js` | Create | Pure functions, on `window.Axis3` in the browser and `module.exports` in Node |
| `script.js` | Rewrite in stages | Page behaviour only |
| Seven HTML pages | Rewrite markup | Content |
| `assets/fonts/` | Create | Four font files, three licences |
| `assets/images/` | Create | `favicon.svg`, `poster1.svg` to `poster3.svg` |
| `tests/site.test.js` | Create | Checks on the HTML and CSS files |
| `tests/logic.test.js` | Create | Checks on `logic.js` |

**Run all tests:** `node --test tests/*.test.js`

**Browser checks:** serve the project with `python3 -m http.server 8932 --bind 127.0.0.1` and stop it afterwards. Between Tasks 1 and 8, pages not yet rebuilt look broken. That is expected on this branch.

---

### Task 1: Fonts, colours and base styles

**Files:**
- Create: `assets/fonts/*`, `tests/site.test.js`
- Modify: `style.css` (replace the whole file)

**Interfaces:**
- Produces, CSS variables: `--slate --coral --ink --white --tint-1 --tint-2 --tint-3 --slate-dark`, `--font-display --font-body --font-math`, `--pad: clamp(20px, 5vw, 64px)`.
- Produces, classes: `.btn` (slate), `.btn--line` (outlined, 2px ink `border`), `.band` (full-width section with `--pad` at the sides), `.tint-1 .tint-2 .tint-3`, `.two-col` (3:2 columns, one column below 760px), `.nowrap`, `.placeholder`, `.visually-hidden`, `.skip-link`, `.only-wide` and `.only-narrow` (switch at 760px), `.math`.
- Produces, in `tests/site.test.js`: `const REBUILT = []`, the list of finished pages. Each page task adds its file name, and every page check loops over it.

- [ ] **Step 1: Get the owner's OK to download the fonts, then create the branch**

Ask first. The files are about 690 KB in total, all under the SIL Open Font License.

```bash
git switch -c redesign-two-ink
git add docs && git commit -m "docs: add redesign spec, mockups and plan"
```

- [ ] **Step 2: Download the fonts**

From `https://raw.githubusercontent.com/google/fonts/main/ofl/`:

| Source | Save as, in `assets/fonts/` |
|---|---|
| `gabarito/Gabarito%5Bwght%5D.ttf` | `Gabarito.ttf` |
| `atkinsonhyperlegible/AtkinsonHyperlegible-Regular.ttf` | `AtkinsonHyperlegible-Regular.ttf` |
| `atkinsonhyperlegible/AtkinsonHyperlegible-Bold.ttf` | `AtkinsonHyperlegible-Bold.ttf` |
| `stixtwotext/STIXTwoText%5Bwght%5D.ttf` | `STIXTwoText.ttf` |
| each folder's `OFL.txt` | `Gabarito-OFL.txt`, `AtkinsonHyperlegible-OFL.txt`, `STIXTwoText-OFL.txt` |

These are the full files, not cut-down web versions, so symbols are less likely to be missing.

- [ ] **Step 3: Write the failing tests**

`readCodepoints(file)` reads the font's `cmap` table (formats 4 and 12) and returns a `Set` of code points. `contrast(a, b)` is the WCAG ratio. `cssVar(name)` reads a variable from `style.css`.

```js
test('fonts are local and licensed', () => {
  for (const f of ['Gabarito.ttf', 'AtkinsonHyperlegible-Regular.ttf', 'AtkinsonHyperlegible-Bold.ttf', 'STIXTwoText.ttf',
    'Gabarito-OFL.txt', 'AtkinsonHyperlegible-OFL.txt', 'STIXTwoText-OFL.txt']) assert.ok(existsSync(`assets/fonts/${f}`), f);
});
test('the formula font has every symbol the site uses', () => {
  const has = readCodepoints('assets/fonts/STIXTwoText.ttf');
  for (const c of 'σεẑx√²×÷−±') for (const p of c) assert.ok(has.has(p.codePointAt(0)), p);
});
test('text colours meet the spec', () => {
  const v = cssVar;
  for (const bg of ['--white', '--tint-1', '--tint-2', '--tint-3']) assert.ok(contrast(v('--ink'), v(bg)) >= 12.2, bg);
  assert.ok(contrast(v('--white'), v('--slate')) >= 6.8);
  assert.ok(contrast(v('--ink'), v('--coral')) >= 5.3);
});
test('css follows the design rules', () => {
  assert.doesNotMatch(css, /box-shadow|gradient\(|https?:/);
  assert.doesNotMatch(css, /[^-]color:\s*var\(--coral\)/);
});
```

- [ ] **Step 4: Run and see them fail**

Run: `node --test tests/*.test.js`. Expected: the colour tests fail because `--slate` is missing. The font file tests already pass; if the symbol test fails, stop and report which symbol.

- [ ] **Step 5: Replace `style.css`**

Fonts with `@font-face` and `font-display: swap`; Gabarito `font-weight: 700 800`, STIX `font-weight: 500`. Then tokens, base elements and the classes above. Take button and heading sizes from `home.html`. On hover, `.btn` turns dark slate and `.btn--line` fills with slate tint. Keep the current file's `prefers-reduced-motion` block. If Atkinson lacks σ, ε or √ (check with `readCodepoints`), wrap those symbols in `.math` on every page.

- [ ] **Step 6: Run the tests.** Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add assets/fonts tests style.css && git commit -m "style: add local fonts and slate and coral base"
```

---

### Task 2: Header, menu and Home

**Files:**
- Create: `assets/images/favicon.svg`
- Modify: `index.html`, `style.css`, `script.js`
- Test: `tests/site.test.js`

**Interfaces:**
- Consumes: Task 1's classes, variables and `REBUILT`.
- Produces: the shared page shell that Tasks 3, 4, 7 and 8 copy exactly from `index.html`:
  - `<head>`: title, description, `<link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml">`, `style.css`, `<script>document.documentElement.className = 'js'</script>`, then `logic.js` and `script.js` with `defer`. `logic.js` does not exist until Task 5, so add that line in Task 5.
  - `<header class="site-header">`: a `.brand` link to `index.html` with the logo SVG at 44px high, `<button class="menu-btn" aria-expanded="false" aria-controls="site-nav">Menu</button>`, `<nav id="site-nav" aria-label="Main">`.
  - `<footer class="site-footer">`: "3AXIS Edu. A CSC4702/CCS4702 group project, Semester 1 2026/2027."

- [ ] **Step 1: Write the failing tests.** Add `'index.html'` to `REBUILT`, then for every page in `REBUILT`:

```js
const NAV = [['Home', 'index.html'], ['Videos', 'videos.html'], ['Lab', 'interactive.html'], ['Reflection', 'reflection.html']];
// links(html, id) returns [text, href] pairs inside the element with that id
assert.deepEqual(links(html, 'site-nav'), NAV);
assert.equal((navHtml(html).match(/aria-current=/g) || []).length, 1);
assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
assert.match(html, /<html lang="en">/);
assert.match(html, /rel="icon" href="assets\/images\/favicon\.svg"/);
assert.doesNotMatch(html, /—|Try it<|\[Member|noise-demo/);
assert.doesNotMatch(html.replaceAll('http://www.w3.org/2000/svg', ''), /https?:/);
```

Also, across `REBUILT`: titles and descriptions are all different; every local `href`, `src` and `poster` points to a real file, except `assets/video1.mp4` to `video3.mp4`; every `#anchor` exists as an `id`, except `interactive.html#echo` and `#noise`, which `script.js` handles. On Home:

```js
assert.deepEqual(teamNames(home), ['Hanif', 'Xiyi', 'Nurzhaina']); // text of .team h3
assert.match(home, /Blue-grey is the ping going out\. Coral is the echo coming back\./);
```

- [ ] **Step 2: Run and see them fail.** Expected: FAIL on the menu, which still says "Try it".

- [ ] **Step 3: Build the shell.** `favicon.svg` is a copy of `logo.svg`. The current page's link gets `aria-current="page"` and a 4px underline.

- [ ] **Step 4: Write the menu in `script.js`** as `initMenu()`. Only under `html.js` and below 760px does the button show and the nav hide. Clicking toggles `aria-expanded` and an `is-open` class. Escape closes it and returns focus to the button. Without JavaScript the button is hidden and the links show.

- [ ] **Step 5: Build Home** from `home.html`:
  - Hero title, introduction, buttons, caption and level panels use the mockup's text. "Send a ping" links to `interactive.html`.
  - The wide scene goes in `.only-wide`, and the 390 × 330 scene from `home-phone.html` in `.only-narrow`. Give each its own `clipPath` id. Hide the second from screen readers with `aria-hidden="true"`.
  - "What a sensor does" keeps the three paragraphs from the current "The topic: robot sensors". "Project objectives" keeps the current four.
  - Level panels underline their title on hover, and draw their focus outline inside their edge so a neighbour can't cover it.
  - Team roles stay `[Role]` placeholders.

- [ ] **Step 6: Run the tests.** Expected: PASS.

- [ ] **Step 7: Check in the browser** at 320, 375, 768 and 1280px. `document.documentElement.scrollWidth` equals the window width at each. The menu opens, closes with Escape, and works with only the keyboard. The page matches the mockup.

- [ ] **Step 8: Commit**

```bash
git add index.html style.css script.js assets/images tests && git commit -m "feat: rebuild home page, header and menu"
```

This commit includes the owner's slider fix, because it is already in `script.js`. Say so in the report.

---

### Task 3: Videos page and missing-video drawing

**Files:**
- Create: `assets/images/poster1.svg` to `poster3.svg` (copy from the mockups folder)
- Modify: `videos.html`, `script.js` (the "Missing video fallback" block), `style.css`
- Test: `tests/site.test.js`

**Interfaces:**
- Consumes: the page shell from Task 2.
- Produces: the video block that Task 4 reuses: `<div class="video-frame"><video controls preload="metadata" width="1280" height="720" poster="assets/images/posterN.svg">…</video></div>`.

- [ ] **Step 1: Write the failing tests.** Add `'videos.html'` to `REBUILT`. For N = 1 to 3, the page contains `poster="assets/images/posterN.svg"`, `src="assets/videoN.mp4"`, `Read the Level N notes` and a link to `videoN.html`.

- [ ] **Step 2: Run and see them fail.** Expected: FAIL on the missing posters.

- [ ] **Step 3: Build the page** as three `<li class="band tint-N">` rows, video on the same side each time. Keep the current descriptions and "Who it is for" lines. The heading is "Video gallery".

- [ ] **Step 4: Change `showMissing()`** so it replaces the `<video>` with the poster as an `<img alt="">`, and an ink strip below it with `role="status"` saying "Video coming soon". The frame then grows by the height of the strip, so the 16:9 ratio belongs on the video and image, not the frame.

- [ ] **Step 5: Run the tests, then check in the browser.** Expected: PASS. All three rows show their drawing and the strip, at all four widths. Then make an empty `assets/video1.mp4` and reload: it still shows "Video coming soon". Delete that file.

- [ ] **Step 6: Commit**

```bash
git add videos.html script.js style.css assets/images tests && git commit -m "feat: rebuild video gallery with level drawings"
```

---

### Task 4: Level pages

**Files:**
- Modify: `video1.html`, `video2.html`, `video3.html`, `style.css`
- Test: `tests/site.test.js`

**Interfaces:**
- Consumes: the page shell (Task 2) and video block (Task 3).
- Produces, on Levels 2 and 3, the markup Task 5 brings to life:

```html
<section class="calc" data-question="drive" aria-labelledby="calc-title"> <!-- "readings" on Level 3 -->
  <h2 id="calc-title">Work it out</h2>
  <label for="calc-answer">How far can the robot drive?</label>
  <input id="calc-answer" type="text" inputmode="decimal" autocomplete="off" aria-describedby="calc-result">
  <button type="button" class="btn calc-check">Check my answer</button>
  <p id="calc-result" role="status"></p>
  <details><summary>Show the working</summary><ol>…</ol></details>
</section>
```

- [ ] **Step 1: Write the failing tests.** Add the three pages to `REBUILT`, and check:

```js
assert.doesNotMatch(level1, /data-question/);                  // Level 1 promises no maths
assert.match(level2, /data-question="drive"/);
assert.match(level3, /data-question="readings"/);
assert.ok(level1.includes('interactive.html#echo') && level2.includes('interactive.html#echo'));
assert.ok(level3.includes('interactive.html#noise'));
for (const s of ['12 ms', '50 cm', '2.058', '1.56 m']) assert.ok(level2.includes(s), s);
for (const s of ['σ = 6 cm', '1.5 cm', '16 readings']) assert.ok(textOf(level3).includes(s), s);
// The working comes after the answer box
for (const p of [level2, level3]) assert.ok(p.indexOf('calc-answer') < p.indexOf('Show the working'));
```

- [ ] **Step 2: Run and see them fail.**

- [ ] **Step 3: Build the shared layout** in the spec's order: level links, title beside video on the level's tint, picture, notes, "Work it out" (Levels 2 and 3), "Try it yourself". The level links are `<nav aria-label="Levels">` with `aria-current="page"` on the current one. In the main menu, "Videos" has `aria-current="true"` on these pages.

- [ ] **Step 4: Move the content over.** Lead, summary, key ideas, mini challenge, answer and word list come from the current pages in full. Level 3's "Glossary" heading becomes "Word list". The picture, the "Work it out" text and "Try it yourself" come from the mockups. Level 1 keeps its current clap activity.

- [ ] **Step 5: Keep formulas readable on phones.** `.formula` wraps instead of scrolling sideways. Wrap each short sum such as "σ = 6 cm" in `.nowrap`.

- [ ] **Step 6: Run the tests, then check in the browser** at all four widths and with JavaScript off, where the question and the working still show. In particular, look at Level 3's long formula at 320px. Expected: PASS and no sideways scrolling.

- [ ] **Step 7: Commit**

```bash
git add video1.html video2.html video3.html style.css tests && git commit -m "feat: rebuild level pages with calculation questions"
```

---

### Task 5: Answer checking

**Files:**
- Create: `logic.js`, `tests/logic.test.js`
- Modify: `script.js`, and the `<head>` of every rebuilt page (add `logic.js` before `script.js`)

**Interfaces:**
- Consumes: Task 4's `.calc` markup.
- Produces: `Axis3.checkAnswer(question: 'drive' | 'readings', text: string): string`, the message to show. `logic.js` ends by setting `window.Axis3` when there is a window and `module.exports` when there is a module.

- [ ] **Step 1: Write the failing tests**

```js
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
for (const [q, cases] of Object.entries({ drive, readings }))
  for (const [text, message] of Object.entries(cases))
    test(`${q}: "${text}"`, () => assert.equal(checkAnswer(q, text), message));

test('accepts 1.55 to 1.60, spaces and a decimal comma', () => {
  for (const t of ['1.55', '1.6', '1.60', '1.558', ' 1.56 ', '1,56']) assert.match(checkAnswer('drive', t), /^Correct/, t);
  for (const t of ['1.54', '1.61']) assert.match(checkAnswer('drive', t), /^Not quite/, t);
});
test('only plain numbers count', () => {
  for (const t of ['0x10', '1.6e1', 'Infinity', '16 readings']) assert.match(checkAnswer('readings', t), /^Use a number only/, t);
});
```

- [ ] **Step 2: Run and see them fail.** Expected: "Cannot find module '../logic.js'".

- [ ] **Step 3: Write `checkAnswer`.** Trim, turn one comma into a point, then test against `/^[+-]?(\d+\.?\d*|\.\d+)$/` before `Number()`. Accepted ranges, checked in this order, both ends included:

| Question | Ranges |
|---|---|
| `drive` | 1.55 to 1.60 correct; 2.05 to 2.10; 3.59 to 3.64; 4.09 to 4.14; 154 to 157 |
| `readings` | exactly 16, 4, 2 |

- [ ] **Step 4: Run the tests.** Expected: PASS.

- [ ] **Step 5: Connect it in `script.js`** as `initQuestions()`. The button and the Enter key put the message in `#calc-result`. Typing clears it. Reserve two lines of height so nothing jumps.

- [ ] **Step 6: Check in the browser** on Levels 2 and 3: a correct answer, a wrong one, an empty box, and Enter. Expected: the same messages as the tests.

- [ ] **Step 7: Commit**

```bash
git add logic.js script.js tests *.html && git commit -m "feat: check calculation answers on the page"
```

---

### Task 6: Lab sums

**Files:**
- Modify: `logic.js`, `tests/logic.test.js`

**Interfaces:**
- Produces, all on `Axis3`:

| Function | Returns |
|---|---|
| `echoMs(cm)` | Echo time in ms: `2 * cm / 100 / 343 * 1000` |
| `tripMs(cm)` | Animation length: `1000 + 6 * cm` |
| `takeReadings(old, count, cm, sigma, random = Math.random)` | New array in cm with `count` more, newest last, at most the latest 200 |
| `average(readings)` | Number, or `null` when empty |
| `giveOrTake(sigma, n)` | `sigma / Math.sqrt(n)` |
| `rulerOffset(value, cm)` | `value - cm`, held between -40 and 40 |
| `rulerMarks(cm)` | Five marks from `cm - 40` to `cm + 40` in 20s, `null` for any below 0 |
| `GEO.wide`, `GEO.narrow` | Drawing sizes, below |
| `sceneX(geo, cm)` | x of a reading, held between the robot's face (245) and `geo.dotMax` |
| `signalAt(p, cm, geo)` | `{ phase: 'out' \| 'back', ping, echo, dent, hear }` |
| `labFromHash(hash)` | 1 for `#echo`, 2 for `#noise` and the old `#noise-demo`, otherwise `null` |

`GEO` values, from the mockups. In both, the robot's face is at x 245, y 193.6, and the floor at y 386:

| | width | perCm | waveRef | gap | widths | labelMin | labelMax | dotMax | rulerMid | rulerPerCm |
|---|---|---|---|---|---|---|---|---|---|---|
| wide | 1280 | 2.9 | 200 | 38 | 26, 15, 8 | 110 | 1120 | 1268 | 576 | 13.4 |
| narrow | 640 | 1.15 | 130 | 24 | 18, 11, 6 | 90 | 500 | 628 | 320 | 7.1 |

- [ ] **Step 1: Write the failing tests**

```js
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
```

- [ ] **Step 2: Run and see them fail.**

- [ ] **Step 3: Write the functions.** Random values use Box-Muller with `1 - random()` inside the logarithm. `signalAt` follows this, where `L = cm * geo.perCm`:

```
k = min(1, L / waveRef);  trip = L + 2 * gap * k
out  (p < 0.46): ping = p / 0.46 * trip
back (p >= 0.46): echo = L + (p - 0.46) / 0.46 * trip     radius from the point behind the wall
hit = 0.46 * L / trip;    t = (p - hit) * tripMs(cm) / 1000
dent = t > 0 ? 26 * k * exp(-5t) * sin(18t) : 0
heard = 0.46 + hit;       hear = p > heard ? (p - heard) / (1 - heard) : 0
```

- [ ] **Step 4: Run the tests.** Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add logic.js tests && git commit -m "feat: add lab calculations"
```

---

### Task 7: The Lab page

**Files:**
- Modify: `interactive.html`, `style.css`, `script.js` (replace `initPingDemo` and `initNoiseDemo` with `initLab`)
- Test: `tests/site.test.js`

**Interfaces:**
- Consumes: everything on `Axis3` from Task 6; the page shell from Task 2.
- Element ids: `lab-echo` and `lab-noise` (radio buttons, `name="lab"`), `stage` (scene SVG), `ruler` (close-up), `dist`, `dist-out`, `sigma`, `sigma-out`, `ping-btn`, `take-one`, `take-ten`, `clear-readings`, `result-big`, `result-say`, `lab-status` (visually hidden, `role="status"`), `about-echo`, `about-noise`.

- [ ] **Step 1: Write the failing tests.** Add `'interactive.html'` to `REBUILT`. Every id above appears exactly once. `dist` has `min="10" max="300" step="1" value="100"` and `sigma` has `min="1" max="20" step="1" value="8"`. The page has a `<noscript>`. No text says "Level 1", "Level 2" or "Level 3". `script.js` contains neither `initPingDemo` nor `initNoiseDemo`.

- [ ] **Step 2: Run and see them fail.**

- [ ] **Step 3: Build the page** from `lab.html`.
  - The two labs are a `<fieldset>` with a visually hidden legend "Choose an experiment". Each radio is visually hidden, and its label is styled as the mockup's tab. The label shows the focus outline, drawn inside its edge.
  - The HTML starts as finished Lab 1 at 100 cm: two arrows, "1.00 m away", and "The echo took 5.83 ms. Halve that, because the sound went there and back: 343 × 0.00583 ÷ 2 = 1.00 m."
  - The `<noscript>` reads "The controls on this page need JavaScript. The picture shows a wall 100 cm away." Under `html:not(.js)`, hide the controls and the lab switch.
  - The "What this lab shows" and "Try this" texts come from the mockup. In Lab 2's steps, "Keep pressing the button" becomes "Keep pressing Take 10 readings".

- [ ] **Step 4: Write `initLab()`** around one state object, `{ lab, cm, sigma, readings, p, intro }`, and one `render()` that draws all of it.
  - Start values come from the inputs themselves, so a restored slider is right. The address's `#echo` or `#noise` beats the restored radio. Listen for `hashchange` and `pageshow` too.
  - `matchMedia('(max-width: 899px)')` picks `GEO.narrow` or `GEO.wide` and the matching `viewBox` (640 or 1280 by 420; the ruler 640 × 150 or 1152 × 132). On a change it only draws again; a running ping carries on, because its progress `p` doesn't depend on size.
  - Port the drawing helpers `arc()` and `bar()` from the script in `lab.html`. Draw dots as one path. During a ping, update attributes only; don't create elements.

- [ ] **Step 5: Write the ping.** One `requestAnimationFrame` loop sets `p` from 0 to 1 over `tripMs(cm)`.
  - The first ping (`intro: true`) plays once, only when the page opens on Lab 1. During it the button still says "Send a ping", nothing is locked, any control stops it, and nothing is announced.
  - During a pressed ping: `aria-disabled="true"` on the button, distance slider and radios, and the button says "Listening" in ink on slate tint. Cancel `click` on the radios. If the slider moves, set it back to `state.cm`.
  - Check `prefers-reduced-motion` at each press, not just at load. If it is on, skip to the result.
  - `result-big` shows "Ping going out", then "Echo coming back". At the end, copy the result into `lab-status` so screen readers hear it once.

- [ ] **Step 6: Write Lab 2.**
  - Moving either slider empties `readings` and `lab-status`.
  - With readings: "180.6 cm, give or take 2.5", then "The average of 10 readings. The wall is really at 180 cm." Use "1 reading" for one. At 200, add "Keeping the latest 200 readings."
  - Without: "No readings yet", then "Take some readings and watch the average settle on the wall."
  - Clear empties the readings, announces "Readings cleared.", is then disabled, and moves focus to `take-one`.
  - Changing labs keeps distance, noise and readings.

- [ ] **Step 7: Run the tests.** Expected: PASS.

- [ ] **Step 8: Check in the browser**

| Do | Expect |
|---|---|
| Set 30, 100, 300 cm in Lab 1 | 1.75, 5.83, 17.49 ms |
| Send a ping, then try the slider, the other lab and the button | Nothing changes until it finishes, then all work |
| Send a ping at 300 cm and change the width from 1280 to 375 halfway | The ping finishes and the controls unlock |
| Open `#noise`, then `#echo`, then `#noise-demo` | Lab 2, Lab 1, Lab 2 |
| Take 10 readings, move distance; take 10, move noise | Dots, average and count clear both times |
| Set 10 cm and noise 20, take 50 readings | No dot is drawn over the robot |
| Set 240 cm, open Home, press Back | Label, slider, drawing and result agree |
| Turn on reduced motion, reload, send a ping | No movement, and the result appears at once |
| Use only the keyboard | Every control works, with a visible outline |
| 320, 375, 768, 1280px | No sideways scrolling, and drawing labels are at least 16px |

- [ ] **Step 9: Commit**

```bash
git add interactive.html style.css script.js tests && git commit -m "feat: replace sensor demos with a two-part lab"
```

---

### Task 8: Reflection page

**Files:**
- Modify: `reflection.html`, `style.css`
- Test: `tests/site.test.js`

- [ ] **Step 1: Write the failing tests.** Add `'reflection.html'` to `REBUILT`. The page has no `<table>`, has three `<section>` panels each with Language, Maths and Activity, names Hanif, Xiyi and Nurzhaina in the acknowledgements, and keeps placeholders for three contributions, the team reflection, the lecturer's name and other sources (six in all).

- [ ] **Step 2: Run and see them fail.**

- [ ] **Step 3: Build the page** from `reflection.html` in the mockups. Keep the current "Why we made this" text, references and table wording, but write "lab" where the table says "demo". The robot is decorative, so give it `aria-hidden="true"`.

- [ ] **Step 4: Run the tests, then check in the browser.** Expected: PASS. "acknowledgements" fits at 320px, and the panels stack on a phone.

- [ ] **Step 5: Commit**

```bash
git add reflection.html style.css tests && git commit -m "feat: rebuild reflection page"
```

---

### Task 9: Whole-site check

**Files:**
- Modify: whatever the checks find; `README.md` (how to open the site and run the tests)
- Test: `tests/site.test.js`

- [ ] **Step 1: Add the last tests.** `REBUILT` holds all seven pages. Every class selector in `style.css` is used by a page or by `script.js`. No old colour is left in any page or stylesheet: `#c2410c`, `#0f766e`, `#faf7f2`, `#1f2a44`.

- [ ] **Step 2: Run them, and delete the unused CSS they find.** Expected in the end: PASS.

- [ ] **Step 3: Go through the spec's "How we will know it works" list** and write down the evidence for each of the eight points. Include 200% zoom, keyboard only, and the console on every page.

- [ ] **Step 4: Ask the owner to do two checks that can't be done here:** double-click `index.html` with Wi-Fi off and look at every page, and watch a ping on a real phone.

- [ ] **Step 5: Commit**

```bash
git add README.md style.css tests && git commit -m "chore: finish redesign checks"
```

Stage any page fixed in this task by name as well.

**Not in this plan:** the 1200 × 630 preview picture and the `canonical` link. The spec adds them once the site has a web address.
