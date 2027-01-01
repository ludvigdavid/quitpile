// Draws all money and confetti as one picture (assets/atlas.png) plus src/bank/atlas.json with the position of each
// sprite. Run: node tools/sprites.mjs. The designs are our own. Sizes below are in points at scale 1.
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const K = 4; // pixels per point
const defs = `<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A3"/><stop offset=".45" stop-color="#F8C648"/><stop offset="1" stop-color="#DE9A1E"/></linearGradient>
<linearGradient id="gi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3B535"/><stop offset="1" stop-color="#FFD769"/></linearGradient>
<linearGradient id="ge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3BE49"/><stop offset=".5" stop-color="#C27E13"/><stop offset="1" stop-color="#9A5E0C"/></linearGradient>
</defs>`;
const ONE = (c, x = 0, y = 0) => `<path d="M${-3.5 + x} ${-3.4 + y}L${.9 + x} ${-6.6 + y}V${6.6 + y}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const coin = (i, n) => { // i = 0 seen from the front, n-1 from the side
  const t = (i / (n - 1)) * Math.PI / 2, c = Math.max(Math.cos(t), .04), e = 4.6 * Math.sin(t), r = 14.6, x = -e / 2;
  const reeds = e > 1 ? Array.from({ length: 15 }, (_, k) => { const a = (-84 + k * 12) * Math.PI / 180, y = r * Math.sin(a), q = r * Math.cos(a) * c;
    return `<path d="M${x + q} ${y}h${e}" stroke="#8A520A" stroke-opacity=".45" stroke-width=".55"/>`; }).join('') : '';
  return `<g><path d="M${x} ${-r}h${e}a${r * c} ${r} 0 0 1 0 ${2 * r}h${-e}z" fill="url(#ge)" stroke="#8F5A10" stroke-width=".7"/>${reeds}
  <g transform="translate(${x} 0) scale(${c} 1)"><circle r="${r}" fill="url(#g)" stroke="#B97A14" stroke-width=".8"/>
  <circle r="11.3" fill="url(#gi)" stroke="#D69A25" stroke-width=".8"/><path d="M-9.9-5.4A11.3 11.3 0 0 1 5.4-9.9" fill="none" stroke="#B97A14" stroke-opacity=".55" stroke-width=".9" stroke-linecap="round"/>
  ${ONE('#A96A0A', .7, .8)}${ONE('#FFF0B8')}
  <path d="M-12.6-4.6A13.4 13.4 0 0 1-4.6-12.6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.5" stroke-linecap="round"/></g></g>`; };
const N = 8, sprites = [];
for (let i = 0; i < N; i++) sprites.push(['coin' + i, 32, 32, coin(i, N)]);
const colours = ['#A3294F', '#E08FA0', '#F4C3C0', '#F8C648', '#DCE8CF'];
colours.forEach((c, k) => { [1, .6, .2].forEach((w, j) => sprites.push([`conf${k}_${j}`, 9, 9, `<rect x="${-3.4 * w}" y="-4" width="${6.8 * w}" height="8" rx="${1.2 * w}" fill="${c}"/>`])); });
const W = 1040, map = {}; let x = 0, y = 0, rowH = 0, body = '';
for (const [name, w, h, svg] of sprites) { const pw = w * K, ph = h * K; if (x + pw > W) { x = 0; y += rowH + 4; rowH = 0; }
  map[name] = [x, y, pw, ph]; body += `<g transform="translate(${x + pw / 2} ${y + ph / 2}) scale(${K})">${svg}</g>`; x += pw + 4; rowH = Math.max(rowH, ph); }
const H = y + rowH;
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
const shot = async (file, w, h, inner, bg) => { await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<body style="margin:0;background:${bg || 'transparent'}"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block">${defs}${inner}</svg>`); await p.screenshot({ path: file, omitBackground: !bg }); };
await shot('assets/atlas.png', W, H, body);
fs.writeFileSync('src/bank/atlas.json', JSON.stringify({ pixelsPerPoint: K, sprites: map }));
const one = { coin: [32, 32, coin(0, N)] };
for (const [n, [w, h, s]] of Object.entries(one)) await shot(`assets/money/${n}.png`, w * 4, h * 4, `<g transform="translate(${w * 2} ${h * 2}) scale(4)">${s}</g>`);
// App icon: a small heap on blush
const at = (x, y, s, a, g) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${g}</g>`;
const heap = (o = 0) => at(300, 770 + o, 8.6, -8, coin(0, N)) + at(735, 775 + o, 8.6, 14, coin(0, N)) + at(515, 800 + o, 8.6, 4, coin(0, N)) + at(400, 575 + o, 8.6, -16, coin(0, N)) + at(632, 585 + o, 8.6, 10, coin(0, N)) + at(518, 360 + o, 8.6, -6, coin(0, N));
await shot('assets/icon.png', 1024, 1024, `<rect width="1024" height="1024" fill="#F4CFCB"/><circle cx="512" cy="620" r="430" fill="#F9E2DE"/>${heap(-60)}`, '#F4CFCB');
await shot('assets/splash-icon.png', 1024, 1024, heap(-60));
await p.setViewportSize({ width: 64, height: 64 }); await p.setContent(`<body style="margin:0"><svg width="64" height="64" viewBox="0 0 32 32">${defs}<g transform="translate(16 16)">${coin(0, N)}</g></svg>`); await p.screenshot({ path: 'assets/favicon.png', omitBackground: true });
await b.close(); console.log('atlas', W, H, Object.keys(map).length);
