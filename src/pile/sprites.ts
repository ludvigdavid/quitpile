// Which pictures to draw where, the same for the iPhone (Skia) and the web preview (canvas).
import atlas from './atlas.json';
import type { Sim } from './sim';

export const PX = atlas.pixelsPerPoint;
export const SPRITES: Record<string, number[]> = atlas.sprites; // x, y, width, height in the atlas
const COIN = Array.from({ length: 8 }, (_, i) => 'coin' + i);
const CONF = Array.from({ length: 5 }, (_, c) => [0, 1, 2].map(w => `conf${c}_${w}`));

/** Calls put for everything in the pile, centre first. Positions lie between the last two physics steps, which keeps the movement even. */
export const eachSprite = (sim: Sim, put: (name: string, x: number, y: number, cos: number, sin: number) => void) => {
  const t = sim.between;
  for (const i of sim.items) {
    const p = i.body.position, a = i.pa + (i.body.angle - i.pa) * t, c = Math.cos(a), s = Math.sin(a), size = sim.scale * (i.dying || 1);
    const name = i.kind === 'coin' ? COIN[Math.max(Math.round(Math.abs(Math.sin(i.flip)) * 7), i.rest)] : i.kind;
    put(name, i.px + (p.x - i.px) * t + i.ox * c - i.oy * s, i.py + (p.y - i.py) * t + i.ox * s + i.oy * c, c * size, s * size);
  }
  for (const b of sim.bits) {
    const size = b.size * Math.min(1, b.life / 20), k = 1 - t;
    put(b.star ? 'star' : CONF[b.colour][Math.min(2, Math.floor(Math.abs(Math.sin(b.flip)) * 3))], b.x - b.vx * k, b.y - b.vy * k, Math.cos(b.a) * size, Math.sin(b.a) * size);
  }
};
