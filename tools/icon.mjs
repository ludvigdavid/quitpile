// Draws the app icon, the splash screen's picture and the favicon from the app's own waves and letters. Run: node tools/icon.mjs
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const font = fs.readFileSync('node_modules/@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf').toString('base64');
const wave = (y, k, c) => `<path d="M0 ${y}Q256 ${y - 110 * k} 512 ${y}T1024 ${y}V1024H0Z" fill="${c}"/>`;
const icon = `<rect width="1024" height="1024" fill="#A3294F"/>${wave(640, 1, '#EDBFBE')}${wave(835, -1, '#F8E3DF')}<text x="500" y="765" text-anchor="middle" font-family="N" font-size="780" fill="#FFF4F0" stroke="#A3294F" stroke-width="44" stroke-linejoin="round" paint-order="stroke">1</text>`;
const name = `<text x="512" y="570" text-anchor="middle" font-family="N" font-size="240" letter-spacing="-5" fill="#FFF4F0">Quitpile</text>`;
const b = await pw.chromium.launch(), p = await b.newPage();
for (const [file, size, art] of [['icon', 1024, icon], ['splash-icon', 1024, name], ['favicon', 64, icon]]) {
  await p.setViewportSize({ width: size, height: size }); await p.setContent(`<style>@font-face{font-family:N;src:url(data:font/ttf;base64,${font})}</style><body style="margin:0"><svg width="${size}" height="${size}" viewBox="0 0 1024 1024" style="display:block">${art}</svg>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `assets/${file}.png`, omitBackground: true });
}
await b.close();
