// Writes a made-up save into AsyncStorage's folder on a simulator. Run: node tools/sample-save.mjs <folder>
import fs from 'node:fs'; import path from 'node:path';
import { start } from '../src/engine/time.ts';
const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ quitpile: JSON.stringify(start(Date.now() - 71 * 864e5)) }));
