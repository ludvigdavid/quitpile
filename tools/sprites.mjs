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
// App icon: the pig from the app (run tools/pig.py first) with a large coin in its slot, on the app's background. The splash screen is the pig alone.
const pig = JSON.parse(fs.readFileSync('src/bank/pig.json')), pic = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const bank = (x, y, w, c) => { const [fx, fy, fw, fh] = pig.front.map(v => v * w), cx = x + w * pig.slotX, cy = y + w * pig.ratio * pig.slotY - c * 0.25;
  return `<image href="${pic('assets/pig.png')}" x="${x}" y="${y}" width="${w}" height="${w * pig.ratio}"/>` + (c ? `<image href="${pic(path.join(dir, 'large.png'))}" x="${cx - c / 2}" y="${cy - c / 2}" width="${c}" height="${c}"/><image href="${pic('assets/pig-front.png')}" x="${x + fx}" y="${y + fy}" width="${fw}" height="${fh}"/>` : ''); };
await shot('assets/icon.png', 1024, 1024, `<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#FFFBF7"/><stop offset="1" stop-color="#F8E3DF"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#a)"/><path d="M0 640C220 540 380 560 560 650S880 730 1024 620V1024H0Z" fill="#F3D0CB"/>${bank(-22, 130, 1060, 275)}`, '#F8E3DF');
await shot('assets/splash-icon.png', 1024, 1024, bank(0, 64, 1024, 0));
await p.setViewportSize({ width: 64, height: 64 }); await p.setContent(`<body style="margin:0"><svg width="64" height="64" viewBox="0 0 32 32"><g transform="translate(16 16) scale(1.05)">${big}</g></svg>`); await p.screenshot({ path: 'assets/favicon.png', omitBackground: true });
await b.close(); console.log('atlas', W, H, Object.keys(map).length);
