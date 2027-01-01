// Draws all money and confetti as one picture (assets/atlas.png) plus src/pile/atlas.json with the position of each
// sprite. Run: node tools/sprites.mjs. The designs are our own. Sizes below are in points at scale 1.
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const K = 4; // pixels per point
const defs = `<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A3"/><stop offset=".45" stop-color="#F8C648"/><stop offset="1" stop-color="#DE9A1E"/></linearGradient>
<linearGradient id="gi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3B535"/><stop offset="1" stop-color="#FFD769"/></linearGradient>
<linearGradient id="ge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3BE49"/><stop offset=".5" stop-color="#C27E13"/><stop offset="1" stop-color="#9A5E0C"/></linearGradient>
<linearGradient id="bt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B8"/><stop offset="1" stop-color="#FAD060"/></linearGradient>
<linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7C443"/><stop offset="1" stop-color="#D8921B"/></linearGradient>
<linearGradient id="sack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3D9B4"/><stop offset=".6" stop-color="#DDB582"/><stop offset="1" stop-color="#B98955"/></linearGradient>
<linearGradient id="note" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCE8CF"/><stop offset="1" stop-color="#A9C4A0"/></linearGradient>
</defs>`;
const HEART = 'M0 5.6C-7.4.6-6.2-5-2.9-5-1.3-5-.4-4 0-3 .4-4 1.3-5 2.9-5 6.2-5 7.4.6 0 5.6Z';
const coin = (i, n) => { // i = 0 seen from the front, n-1 from the side
  const t = (i / (n - 1)) * Math.PI / 2, c = Math.max(Math.cos(t), .04), e = 4.6 * Math.sin(t), r = 14.6, x = -e / 2;
  const reeds = e > 1 ? Array.from({ length: 15 }, (_, k) => { const a = (-84 + k * 12) * Math.PI / 180, y = r * Math.sin(a), q = r * Math.cos(a) * c;
    return `<path d="M${x + q} ${y}h${e}" stroke="#8A520A" stroke-opacity=".45" stroke-width=".55"/>`; }).join('') : '';
  return `<g><path d="M${x} ${-r}h${e}a${r * c} ${r} 0 0 1 0 ${2 * r}h${-e}z" fill="url(#ge)" stroke="#8F5A10" stroke-width=".7"/>${reeds}
  <g transform="translate(${x} 0) scale(${c} 1)"><circle r="${r}" fill="url(#g)" stroke="#B97A14" stroke-width=".8"/>
  <circle r="11.3" fill="url(#gi)" stroke="#D69A25" stroke-width=".8"/><path d="M-9.9-5.4A11.3 11.3 0 0 1 5.4-9.9" fill="none" stroke="#B97A14" stroke-opacity=".55" stroke-width=".9" stroke-linecap="round"/>
  <path d="${HEART}" transform="translate(.5 .8) scale(1.12)" fill="#B9780F"/><path d="${HEART}" transform="scale(1.12)" fill="#FFE8A0"/>
  <path d="M-12.6-4.6A13.4 13.4 0 0 1-4.6-12.6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.5" stroke-linecap="round"/></g></g>`; };
const bill = () => `<g><rect x="-25" y="-11" width="50" height="24" rx="3" fill="#7D9C78"/>${[0, 1, 2, 3].map(k => `<path d="M-24 ${9 + k}H24" stroke="${k % 2 ? '#8FAE88' : '#DCE8CF'}" stroke-width=".7"/>`).join('')}
  <rect x="-25" y="-13" width="50" height="22" rx="3" fill="url(#note)" stroke="#7D9C78" stroke-width=".8"/><rect x="-22.3" y="-10.4" width="44.6" height="16.8" rx="1.8" fill="none" stroke="#86A67F" stroke-width=".7"/>
  <circle cx="-16.5" cy="-2" r="3.2" fill="#B9D0AE"/><circle cx="16.5" cy="-2" r="3.2" fill="#B9D0AE"/>
  <rect x="-6.5" y="-13.4" width="13" height="26.8" rx="1" fill="#C4476B"/><rect x="-6.5" y="9" width="13" height="4.4" rx="1" fill="#8E2145"/><path d="${HEART}" transform="translate(0 -2) scale(.72)" fill="#FFE9EC"/></g>`;
const bag = () => `<g><path d="M-8.5-15C-17-9-23 3-22.4 12.5-22 20-16 23.6 0 23.6S22 20 22.4 12.5C23 3 17-9 8.5-15Z" fill="url(#sack)" stroke="#96693A" stroke-width=".9"/>
  <path d="M-9.5-15.5C-13-19.5-12-23-9-22.6-6.4-24.4-3.2-24.2-1-22.8 1.6-24.6 5-24.2 7-22.4 11-23.4 13-19.5 9.5-15.5Z" fill="#EBCB9E" stroke="#96693A" stroke-width=".9"/>
  <path d="M-15.5 2C-14.5-4-11-8.6-7.5-11.4" fill="none" stroke="#FFF1D8" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".8"/><path d="M4-11.5C5.5-7 9-3 13-.5M-2-11.5C-3-8-5-6-7-4.5" fill="none" stroke="#96693A" stroke-opacity=".45" stroke-width=".9" stroke-linecap="round"/>
  <rect x="-10.4" y="-17" width="20.8" height="4.6" rx="2.3" fill="#A3294F"/><path d="M6-13c4 1 6 4 5.4 7.4M5-13c1.6 2.6 1.6 5.4 0 8" fill="none" stroke="#A3294F" stroke-width="1.7" stroke-linecap="round"/>
  <g transform="translate(0 8.4) scale(.68)"><circle r="13.6" fill="url(#g)" stroke="#B97A14"/><path d="${HEART}" transform="scale(1.3)" fill="#B9780F"/></g></g>`;
const bar = () => `<g><path d="M-22-12.5H22L30 12.5H-30Z" fill="url(#bf)" stroke="#A66A10" stroke-width=".9" stroke-linejoin="round"/><path d="M-22-12.5H22L24.4-5H-24.4Z" fill="url(#bt)"/>
  <path d="M-19.6-2.4H19.6L23-.1V0L25 9.4H-25Z" fill="#E4A52B" fill-opacity=".55"/><path d="${HEART}" transform="translate(0 3.6) scale(.9)" fill="#FFE8A0"/><path d="M-17 3.6h8M9 3.6h8" stroke="#FFE8A0" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M-20.2-10.4H-8" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".9"/></g>`;
const N = 8, sprites = [];
for (let i = 0; i < N; i++) sprites.push(['coin' + i, 32, 32, coin(i, N)]);
sprites.push(['bill', 53, 30, bill()], ['bag', 48, 50, bag()], ['bar', 63, 28, bar()]);
const colours = ['#A3294F', '#E08FA0', '#F4C3C0', '#F8C648', '#DCE8CF'];
colours.forEach((c, k) => { [1, .6, .2].forEach((w, j) => sprites.push([`conf${k}_${j}`, 9, 9, `<rect x="${-3.4 * w}" y="-4" width="${6.8 * w}" height="8" rx="${1.2 * w}" fill="${c}"/>`])); });
sprites.push(['star', 14, 14, '<path d="M0-6.4C.8-1.6 1.6-.8 6.4 0 1.6.8.8 1.6 0 6.4-.8 1.6-1.6.8-6.4 0-1.6-.8-.8-1.6 0-6.4Z" fill="#FFE08A" stroke="#F3B535" stroke-width=".5"/>']);
const W = 1040, map = {}; let x = 0, y = 0, rowH = 0, body = '';
for (const [name, w, h, svg] of sprites) { const pw = w * K, ph = h * K; if (x + pw > W) { x = 0; y += rowH + 4; rowH = 0; }
  map[name] = [x, y, pw, ph]; body += `<g transform="translate(${x + pw / 2} ${y + ph / 2}) scale(${K})">${svg}</g>`; x += pw + 4; rowH = Math.max(rowH, ph); }
const H = y + rowH;
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
const shot = async (file, w, h, inner, bg) => { await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<body style="margin:0;background:${bg || 'transparent'}"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block">${defs}${inner}</svg>`); await p.screenshot({ path: file, omitBackground: !bg }); };
await shot('assets/atlas.png', W, H, body);
fs.writeFileSync('src/pile/atlas.json', JSON.stringify({ pixelsPerPoint: K, sprites: map }));
const one = { coin: [32, 32, coin(0, N)], bill: [53, 30, bill()], bag: [48, 50, bag()], bar: [63, 28, bar()] };
for (const [n, [w, h, s]] of Object.entries(one)) await shot(`assets/money/${n}.png`, w * 4, h * 4, `<g transform="translate(${w * 2} ${h * 2}) scale(4)">${s}</g>`);
// App icon: a small heap on blush
const at = (x, y, s, a, g) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${g}</g>`;
const heap = (o = 0) => at(300, 770 + o, 8.6, -8, coin(0, N)) + at(735, 775 + o, 8.6, 14, coin(0, N)) + at(515, 800 + o, 8.6, 4, coin(0, N)) + at(400, 575 + o, 8.6, -16, coin(0, N)) + at(632, 585 + o, 8.6, 10, coin(0, N)) + at(518, 360 + o, 8.6, -6, coin(0, N));
await shot('assets/icon.png', 1024, 1024, `<rect width="1024" height="1024" fill="#F4CFCB"/><circle cx="512" cy="620" r="430" fill="#F9E2DE"/>${heap(-60)}`, '#F4CFCB');
await shot('assets/splash-icon.png', 1024, 1024, heap(-60));
await p.setViewportSize({ width: 64, height: 64 }); await p.setContent(`<body style="margin:0"><svg width="64" height="64" viewBox="0 0 32 32">${defs}<g transform="translate(16 16)">${coin(0, N)}</g></svg>`); await p.screenshot({ path: 'assets/favicon.png', omitBackground: true });
await b.close(); console.log('atlas', W, H, Object.keys(map).length);
