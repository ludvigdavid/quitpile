// Which pictures to draw where, the same for the iPhone (Skia) and the web (canvas).
import type { Still } from '../engine/pile';
import atlas from './atlas.json';
import type { Sim } from './sim';

export const PX = atlas.pixelsPerPoint;
export const SPRITES: Record<string, number[]> = atlas.sprites; // x, y, width, height in the atlas
const COIN = Array.from({ length: 8 }, (_, i) => 'coin' + i);
const CONF = Array.from({ length: 5 }, (_, c) => [0, 1, 2].map(w => `conf${c}_${w}`));
const DRAWN = 14.9; // the coin's radius in the picture, in points
export type Put = (name: string, x: number, y: number, cos: number, sin: number) => void;

/** The coins that lie still, drawn once and kept. */
export const eachStill = (coins: Still[], r: number, floor: number, put: Put) => {
  const s = r / DRAWN;
  for (const c of coins) put(COIN[c.tilt], c.x, floor - c.y, Math.cos(c.a) * s, Math.sin(c.a) * s);
};
/** Everything that moves. Positions lie between the last two physics steps, which keeps the movement even. */
export const eachMoving = (sim: Sim, put: Put) => {
  const t = sim.between;
  for (const i of sim.items) {
    const p = i.body.position, a = i.pa + (i.body.angle - i.pa) * t, size = (sim.r / DRAWN) * (i.dying ? Math.max(0, Math.min(1, i.dying)) : 1);
    put(COIN[Math.max(Math.round(Math.abs(Math.sin(i.flip + Math.sin(i.turn) * i.wobble)) * 7), i.rest)], i.px + (p.x - i.px) * t, i.py + (p.y - i.py) * t + i.lift + (i.landed ? sim.dip : 0), Math.cos(a) * size, Math.sin(a) * size);
  }
  for (const b of sim.bits) {
    const size = b.size * Math.min(1, b.life / 20), k = 1 - t;
    put(CONF[b.colour][Math.min(2, Math.floor(Math.abs(Math.sin(b.flip)) * 3))], b.x - b.vx * k, b.y - b.vy * k, Math.cos(b.a) * size, Math.sin(b.a) * size);
  }
};
