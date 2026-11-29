// Render og.png (1200×630) from copy.json. Run with any node_modules that has sharp:
//   NODE_PATH=/path/to/node_modules node og.mjs
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const copy = JSON.parse(fs.readFileSync(new URL('./copy.json', import.meta.url)));
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

const words = copy.h1.split(' '); const lines = []; let cur = '';
for (const w of words) { if ((cur + ' ' + w).trim().length > 17) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
lines.push(cur.trim());

const KEYS = ['warm','cup','desk','synth','read','charts','pencil','sore','candy','monthly','klein'];
const secs = KEYS.map(k => copy.sections[k].title);
const INK = '#1d2930', PAPER = '#f1ede4', MUTED = '#59646a';
const C = ['#c2491d', '#f0a81c', '#23405a'];

// a bar chart: one bar per section, height = how many gifts are in it
const data = fs.readFileSync(new URL('./data.js', import.meta.url), 'utf8');
const counts = KEYS.map(k => (data.match(new RegExp('"sec": "' + k + '"', 'g')) || []).length);
const max = Math.max(...counts), bw = 28, gap = 10, ox = 752, base = 456, H = 330;
let bars = `<line x1="${ox - 8}" y1="${base + 1}" x2="${ox + KEYS.length * (bw + gap)}" y2="${base + 1}" stroke="${INK}" stroke-width="2"/>`;
counts.forEach((n, i) => {
  const h = Math.round(n / max * H), x = ox + i * (bw + gap);
  bars += `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" fill="${C[i % 3]}"/>`;
  bars += `<text x="${x + bw / 2}" y="${base - h - 8}" text-anchor="middle" font-family="Menlo, monospace" font-size="15" fill="${MUTED}">${n}</text>`;
});
let band = '';
const hs = [9, 15, 12, 18, 11, 7];
for (let i = 0; i < 120; i++) band += `<rect x="${i * 10}" y="${630 - hs[i % 6] - 6}" width="6" height="${hs[i % 6]}" fill="${C[i % 3]}"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${PAPER}"/>
  ${bars}
  ${band}
  <text x="60" y="92" font-family="Helvetica, Arial" font-size="22" letter-spacing="3" fill="${MUTED}">A SHOPPING LOOKBOOK</text>
  ${lines.map((l, i) => `<text x="60" y="${196 + i * 82}" font-family="Georgia, serif" font-weight="bold" font-size="68" fill="${INK}">${esc(l)}</text>`).join('')}
  <text x="60" y="${214 + lines.length * 82}" font-family="Helvetica, Arial" font-size="27" fill="${INK}">${esc(copy.og_line)}</text>
  ${secs.map((s, i) => `<text x="${60 + (i % 2) * 330}" y="${440 + Math.floor(i / 2) * 27}" font-family="Menlo, monospace" font-size="18" fill="${MUTED}">${esc(s)}</text>`).join('')}
  <text x="752" y="500" font-family="Helvetica, Arial" font-size="20" fill="${MUTED}">drewhoover.com/friend-gift-lookbook</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile(new URL('./og.png', import.meta.url).pathname);
console.log('wrote og.png');
