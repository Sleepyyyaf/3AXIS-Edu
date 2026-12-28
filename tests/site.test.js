'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const path = require('node:path');
const { ROOT, read, readCodepoints, contrast } = require('./helpers.js');

const css = read('style.css');

function cssVar(name) {
  const match = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `${name} is missing from style.css`);
  return match[1];
}

/* ---------- Fonts and colours ---------- */

test('fonts are local and licensed', () => {
  for (const file of ['Gabarito.ttf', 'AtkinsonHyperlegible-Regular.ttf', 'AtkinsonHyperlegible-Bold.ttf', 'STIXTwoText.ttf',
    'Gabarito-OFL.txt', 'AtkinsonHyperlegible-OFL.txt', 'STIXTwoText-OFL.txt']) {
    assert.ok(existsSync(path.join(ROOT, 'assets/fonts', file)), file);
  }
});

// No single font has them all: STIX lacks √, the other two lack σ and ε
test('every font stack can draw every symbol the site uses', () => {
  const files = {
    Gabarito: 'Gabarito.ttf',
    'Atkinson Hyperlegible': 'AtkinsonHyperlegible-Regular.ttf',
    'STIX Two Text': 'STIXTwoText.ttf',
  };
  for (const stack of ['--font-display', '--font-body', '--font-math']) {
    const value = (css.match(new RegExp(`${stack}:([^;]+);`)) || [])[1] || '';
    const has = new Set();
    for (const [name, file] of Object.entries(files)) {
      if (value.includes(name)) readCodepoints(`assets/fonts/${file}`).forEach((c) => has.add(c));
    }
    for (const char of 'σεx\u0302√²×÷−±') assert.ok(has.has(char.codePointAt(0)), `${char} in ${stack}`);
  }
});

test('text colours meet the spec', () => {
  for (const bg of ['--white', '--tint-1', '--tint-2', '--tint-3']) {
    assert.ok(contrast(cssVar('--ink'), cssVar(bg)) >= 12.2, bg);
  }
  assert.ok(contrast(cssVar('--white'), cssVar('--slate')) >= 6.8);
  assert.ok(contrast(cssVar('--ink'), cssVar('--coral')) >= 5.3);
});

test('css follows the design rules', () => {
  assert.doesNotMatch(css, /box-shadow|gradient\(|https?:/);
  assert.doesNotMatch(css, /[^-]color:\s*var\(--coral\)/);
});

/* ---------- Every rebuilt page ---------- */

const REBUILT = ['index.html', 'videos.html', 'video1.html', 'video2.html', 'video3.html', 'interactive.html', 'reflection.html'];
const NAV = [['Home', 'index.html'], ['Videos', 'videos.html'], ['Lab', 'interactive.html'], ['Reflection', 'reflection.html']];
// Not made yet, or handled by script.js instead of an id on the page
const KNOWN_GAPS = ['assets/video1.mp4', 'assets/video2.mp4', 'assets/video3.mp4', 'interactive.html#echo', 'interactive.html#noise'];

const textOf = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const navOf = (html) => (html.match(/<nav id="site-nav"[\s\S]*?<\/nav>/) || [''])[0];
const linksIn = (html) => [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [textOf(m[2]), m[1]]);

for (const page of REBUILT) {
  const html = read(page);

  test(`${page}: has the shared header`, () => {
    assert.deepEqual(linksIn(navOf(html)), NAV);
    assert.equal((navOf(html).match(/aria-current=/g) || []).length, 1);
    assert.match(html, /<button[^>]*class="menu-btn"[^>]*aria-expanded="false"[^>]*aria-controls="site-nav"/);
  });

  test(`${page}: has the basics of a complete page`, () => {
    assert.match(html, /<html lang="en">/);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
    assert.match(html, /rel="icon" href="assets\/images\/favicon\.svg"/);
    assert.match(html, /<main id="main">/);
  });

  test(`${page}: has no old wording and loads nothing from the internet`, () => {
    assert.doesNotMatch(html, /—|Try it<|\[Member|noise-demo/);
    assert.doesNotMatch(html.replaceAll('http://www.w3.org/2000/svg', ''), /https?:/);
  });

  test(`${page}: every local link and file exists`, () => {
    for (const [, target] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
      if (KNOWN_GAPS.includes(target)) continue;
      const [file, id] = target.split('#');
      assert.ok(existsSync(path.join(ROOT, file || page)), target);
      if (id) assert.match(read(file || page), new RegExp(`id="${id}"`), target);
    }
  });

  test(`${page}: ids are not repeated`, () => {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, [...new Set(ids)]);
  });
}

test('every page has its own title and description', () => {
  for (const pattern of [/<title>([^<]+)<\/title>/, /<meta name="description" content="([^"]+)"/]) {
    const found = REBUILT.map((page) => (read(page).match(pattern) || [])[1]);
    assert.ok(found.every(Boolean));
    assert.equal(new Set(found).size, REBUILT.length);
  }
});

/* ---------- Home ---------- */

test('home names the team and explains the colours', () => {
  const home = read('index.html');
  const team = (home.match(/<ul class="team">[\s\S]*?<\/ul>/) || [''])[0];
  assert.deepEqual([...team.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]), ['Hanif', 'Xiyi', 'Nurzhaina']);
  assert.match(home, /Blue-grey is the ping going out\. Coral is the echo coming back\./);
});

/* ---------- Videos ---------- */

test('each video in the gallery has its drawing, file and notes link', () => {
  const page = read('videos.html');
  for (const n of [1, 2, 3]) {
    assert.ok(page.includes(`poster="assets/images/poster${n}.svg"`), `poster ${n}`);
    assert.ok(page.includes(`src="assets/video${n}.mp4"`), `video ${n}`);
    assert.ok(linksIn(page).some(([text, href]) => text === `Read the Level ${n} notes` && href === `video${n}.html`), `notes ${n}`);
  }
});

/* ---------- Level pages ---------- */

test('level pages link to each other and mark the current one', () => {
  for (const n of [1, 2, 3]) {
    const levels = (read(`video${n}.html`).match(/<nav class="level-links"[\s\S]*?<\/nav>/) || [''])[0];
    assert.deepEqual(linksIn(levels), [1, 2, 3].map((i) => [`Level ${i}`, `video${i}.html`]));
    assert.ok(levels.includes(`<a href="video${n}.html" aria-current="page">`), `level ${n}`);
  }
});

test('levels 2 and 3 ask a calculation, and level 1 has no maths', () => {
  const [level1, level2, level3] = [1, 2, 3].map((n) => read(`video${n}.html`));
  assert.doesNotMatch(level1, /data-question/);
  assert.match(level2, /data-question="drive"/);
  assert.match(level3, /data-question="readings"/);
  assert.ok(level1.includes('interactive.html#echo') && level2.includes('interactive.html#echo'));
  assert.ok(level3.includes('interactive.html#noise'));
  for (const s of ['12 ms', '50 cm', '2.058', '1.56 m']) assert.ok(level2.includes(s), s);
  for (const s of ['σ = 6 cm', '1.5 cm', '16 readings']) assert.ok(textOf(level3).includes(s), s);
  for (const page of [level2, level3]) {
    assert.match(page, /<label for="calc-answer">/);
    // The working comes after the answer box, so phones don't show the answer first
    assert.ok(page.indexOf('calc-answer') < page.indexOf('Show the working'));
  }
});

test('every page loads the sums before the page script', () => {
  for (const page of REBUILT) {
    assert.match(read(page), /<script src="logic\.js" defer><\/script>\s*<script src="script\.js" defer><\/script>/, page);
  }
});

/* ---------- Lab ---------- */

test('the lab has every control and result area once', () => {
  const lab = read('interactive.html');
  for (const id of ['lab-echo', 'lab-noise', 'stage', 'ruler', 'dist', 'dist-out', 'sigma', 'sigma-out', 'ping-btn',
    'take-one', 'take-ten', 'clear-readings', 'result-big', 'result-say', 'lab-status', 'about-echo', 'about-noise']) {
    assert.equal(lab.split(`id="${id}"`).length - 1, 1, id);
  }
  assert.match(lab, /<input[^>]*id="dist"[^>]*min="10" max="300" step="1" value="100"/);
  assert.match(lab, /<input[^>]*id="sigma"[^>]*min="1" max="20" step="1" value="8"/);
  assert.match(lab, /<noscript>/);
  assert.doesNotMatch(textOf(lab), /Level [123]/);
});

test('the old demos are gone', () => {
  assert.doesNotMatch(read('script.js'), /initPingDemo|initNoiseDemo/);
});

/* ---------- Reflection ---------- */

test('reflection keeps the comparison, the team and the gaps still to fill', () => {
  const page = read('reflection.html');
  assert.doesNotMatch(page, /<table/);

  const panels = page.match(/<section class="audience[\s\S]*?<\/section>/g) || [];
  assert.equal(panels.length, 3);
  for (const panel of panels) {
    assert.deepEqual([...panel.matchAll(/<dt>([^<]+)<\/dt>/g)].map((m) => m[1]), ['Language', 'Maths', 'Activity']);
  }

  const thanks = page.slice(page.indexOf('id="ack-title"'), page.indexOf('id="refs-title"'));
  for (const name of ['Hanif', 'Xiyi', 'Nurzhaina']) assert.ok(thanks.includes(name), name);

  // Three contributions, the team reflection, the lecturer's name and other sources
  assert.equal(page.split('class="placeholder"').length - 1, 6);
});

/* ---------- Found in review ---------- */

test('the focus outline on a video is not cut off or recoloured', () => {
  const rules = css.match(/\.video-frame[^{}]*\{[^}]*\}/g).join('\n');
  assert.doesNotMatch(rules, /overflow:\s*hidden|outline/);
});

test('numbers stay on the same line as their unit', () => {
  for (const page of REBUILT) {
    const text = read(page)
      .replace(/<head>[\s\S]*?<\/head>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->/g, '')
      .replace(/<(span|strong) class="nowrap">[\s\S]*?<\/\1>/g, '');
    assert.deepEqual(textOf(text.replaceAll('&nbsp;', '_')).match(/\d (?:cm|ms|m\/s|m|s|°C)(?![\w])/g) || [], [], page);
  }
});

/* ---------- Leftovers ---------- */

test('every class in style.css is used', () => {
  const used = REBUILT.map(read).join('\n') + read('script.js');
  const classes = new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.([a-z][\w-]*)(?=[^{}]*\{)/g)].map((m) => m[1]));
  assert.ok(classes.size > 50, 'the class search is broken');
  const unused = [...classes].filter((name) => !new RegExp(`(class="[^"]*|className = '|classList\\.\\w+\\('|querySelector\\w*\\('\\.)(?<![\\w-])${name}(?![\\w-])`).test(used));
  assert.deepEqual(unused, []);
});

test('no old colours are left', () => {
  const all = REBUILT.map(read).join('\n') + css + read('script.js');
  assert.doesNotMatch(all, /#c2410c|#0f766e|#faf7f2|#1f2a44/i);
});
