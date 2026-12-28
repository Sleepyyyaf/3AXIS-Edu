'use strict';
const { readFileSync } = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');

// Every character a TrueType font can draw, from its cmap table (formats 4 and 12)
function readCodepoints(file) {
  const b = readFileSync(path.join(ROOT, file));
  const found = new Set();
  let cmap = 0;
  for (let i = 0; i < b.readUInt16BE(4); i++) {
    const at = 12 + i * 16;
    if (b.toString('latin1', at, at + 4) === 'cmap') cmap = b.readUInt32BE(at + 8);
  }
  for (let i = 0; i < b.readUInt16BE(cmap + 2); i++) {
    const t = cmap + b.readUInt32BE(cmap + 4 + i * 8 + 4);
    const format = b.readUInt16BE(t);
    if (format === 12) {
      for (let g = 0; g < b.readUInt32BE(t + 12); g++) {
        const at = t + 16 + g * 12;
        for (let c = b.readUInt32BE(at); c <= b.readUInt32BE(at + 4); c++) found.add(c);
      }
    } else if (format === 4) {
      const segments = b.readUInt16BE(t + 6) / 2;
      const ends = t + 14;
      const starts = ends + segments * 2 + 2;
      const deltas = starts + segments * 2;
      const offsets = deltas + segments * 2;
      for (let s = 0; s < segments; s++) {
        const end = b.readUInt16BE(ends + s * 2);
        const start = b.readUInt16BE(starts + s * 2);
        const delta = b.readUInt16BE(deltas + s * 2);
        const offset = b.readUInt16BE(offsets + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          const glyph = offset === 0 ? (c + delta) & 0xffff : b.readUInt16BE(offsets + s * 2 + offset + (c - start) * 2);
          if (glyph !== 0) found.add(c);
        }
      }
    }
  }
  return found;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG contrast ratio of two hex colours
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

module.exports = { ROOT, read, readCodepoints, contrast };
