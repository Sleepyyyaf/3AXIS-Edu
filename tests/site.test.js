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
