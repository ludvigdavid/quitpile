// Draws all money and confetti as one picture (assets/atlas.png) plus src/bank/atlas.json with the position of each
// sprite. Run: node tools/sprites.mjs. The designs are our own. Sizes below are in points at scale 1.
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const K = 4; // pixels per point
// The coins are rendered in the same light and glaze as the piggy bank. 0 is how a coin stands in its slot, then it turns half a lap.
import { execFileSync } from 'child_process'; import os from 'os'; import path from 'path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coin-')); execFileSync('python3', ['tools/coin.py', dir]);
const coin = n => `<image x="-18" y="-18" width="36" height="36" href="data:image/png;base64,${fs.readFileSync(path.join(dir, n + '.png')).toString('base64')}"/>`;
const N = 16, sprites = [];
for (let i = 0; i < N; i++) sprites.push(['coin' + i, 36, 36, coin(i)]);
const colours = ['#A3294F', '#E08FA0', '#F4C3C0', '#F8C648', '#DCE8CF'];
colours.forEach((c, k) => { [1, .6, .2].forEach((w, j) => sprites.push([`conf${k}_${j}`, 9, 9, `<rect x="${-3.4 * w}" y="-4" width="${6.8 * w}" height="8" rx="${1.2 * w}" fill="${c}"/>`])); });
const W = 1040, map = {}; let x = 0, y = 0, rowH = 0, body = '';
for (const [name, w, h, svg] of sprites) { const pw = w * K, ph = h * K; if (x + pw > W) { x = 0; y += rowH + 4; rowH = 0; }
  map[name] = [x, y, pw, ph]; body += `<g transform="translate(${x + pw / 2} ${y + ph / 2}) scale(${K})">${svg}</g>`; x += pw + 4; rowH = Math.max(rowH, ph); }
const H = y + rowH;
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
const shot = async (file, w, h, inner, bg) => { await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<body style="margin:0;background:${bg || 'transparent'}"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block">${inner}</svg>`); await p.screenshot({ path: file, omitBackground: !bg }); };
await shot('assets/atlas.png', W, H, body);
fs.writeFileSync('src/bank/atlas.json', JSON.stringify({ pixelsPerPoint: K, sprites: map }));
const big = coin('large');
await shot('assets/money/coin.png', 160, 160, `<g transform="translate(80 80) scale(${160 / 36})">${big}</g>`);
// App icon: a small heap on blush
const at = (x, y, s, a, g) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${g}</g>`;
const heap = (o = 0) => at(300, 770 + o, 8.6, -8, big) + at(735, 775 + o, 8.6, 14, big) + at(515, 800 + o, 8.6, 4, big) + at(400, 575 + o, 8.6, -16, big) + at(632, 585 + o, 8.6, 10, big) + at(518, 360 + o, 8.6, -6, big);
await shot('assets/icon.png', 1024, 1024, `<rect width="1024" height="1024" fill="#F4CFCB"/><circle cx="512" cy="620" r="430" fill="#F9E2DE"/>${heap(-60)}`, '#F4CFCB');
await shot('assets/splash-icon.png', 1024, 1024, heap(-60));
await p.setViewportSize({ width: 64, height: 64 }); await p.setContent(`<body style="margin:0"><svg width="64" height="64" viewBox="0 0 32 32"><g transform="translate(16 16) scale(1.05)">${big}</g></svg>`); await p.screenshot({ path: 'assets/favicon.png', omitBackground: true });
await b.close(); console.log('atlas', W, H, Object.keys(map).length);
