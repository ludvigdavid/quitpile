// Draws the app icon, the splash screen's picture and the favicon: four cells, the last one ticked (src/ui/Mark.tsx draws the same in the app). Run: node tools/icon.mjs
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const font = fs.readFileSync('node_modules/@expo-google-fonts/outfit/800ExtraBold/Outfit_800ExtraBold.ttf').toString('base64');
const mark = (x, y, size, cell, tick) => `<g transform="translate(${x} ${y}) scale(${size / 100})">${[[6, 6, 0.38], [53, 6, 0.6], [6, 53, 0.8], [53, 53, 1]].map(([a, b, o]) => `<rect x="${a}" y="${b}" width="41" height="41" rx="13" fill="${cell}" opacity="${o}"/>`).join('')}<path d="M63.500 74.500L70.500 81.500L84 67" stroke="${tick}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
const icon = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12B076"/><stop offset="1" stop-color="#087549"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>${mark(192, 192, 640, '#fff', '#0A8558')}`;
const splash = ink => `${mark(352, 260, 320, '#0A8558', '#fff')}<text x="512" y="720" text-anchor="middle" font-family="N" font-size="120" fill="${ink}">Quitpile</text>`;
const b = await pw.chromium.launch(), p = await b.newPage();
for (const [file, size, art] of [['icon', 1024, icon], ['splash-icon', 1024, splash('#1A1F27')], ['splash-dark', 1024, splash('#F2F4F7')], ['favicon', 64, icon]]) {
  await p.setViewportSize({ width: size, height: size }); await p.setContent(`<style>@font-face{font-family:N;src:url(data:font/ttf;base64,${font})}</style><body style="margin:0"><svg width="${size}" height="${size}" viewBox="0 0 1024 1024" style="display:block">${art}</svg>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `assets/${file}.png`, omitBackground: true });
}
await b.close();
