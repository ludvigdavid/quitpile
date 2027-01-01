// Writes a made-up save into AsyncStorage's folder on a simulator. Run: node tools/sample-save.mjs <folder>
import fs from 'node:fs'; import path from 'node:path';
import { addDays, key, setDay, start } from '../src/engine/savings.ts';
const today = key(new Date()), dir = process.argv[2];
let s = start({ quitDate: addDays(today, -45), perDay: 15, packPrice: 75, perPack: 20, currency: 'kr', goal: { name: 'Trip to Lisbon', amount: 6000 } }, today);
s = { ...setDay(s, today, 'free'), beta: { coins: 0, limit: 150, meter: true } };
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ quitpile: null }));
// Values over 1024 characters lie in their own file, named after the key's MD5.
fs.writeFileSync(path.join(dir, (await import('node:crypto')).createHash('md5').update('quitpile').digest('hex')), JSON.stringify(s));
