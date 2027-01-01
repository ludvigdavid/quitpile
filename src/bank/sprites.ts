// Which pictures to draw where, the same for the iPhone (Skia) and the web (canvas).
import atlas from './atlas.json';
import type { Flow } from './flow';

export const PX = atlas.pixelsPerPoint;
export const SPRITES: Record<string, number[]> = atlas.sprites; // x, y, width, height in the atlas
const COIN = Array.from({ length: 8 }, (_, i) => 'coin' + i);
const CONF = Array.from({ length: 5 }, (_, c) => [0, 1, 2].map(w => `conf${c}_${w}`));
const DRAWN = 14.9; // the coin's radius in the picture, in points
export type Put = (name: string, x: number, y: number, cos: number, sin: number) => void;

export const each = (flow: Flow, put: Put) => {
  const s = flow.r / DRAWN;
  for (let i = flow.coins.length - 1; i >= 0; i--) { // the one that is furthest in front
    const p = flow.place(flow.coins[i]);
    if (p) put(COIN[Math.round(p.edge * 7)], p.x, p.y, Math.cos(p.a) * s, Math.sin(p.a) * s);
  }
  for (const b of flow.bits) {
    const size = b.size * Math.min(1, b.life / 20);
    put(CONF[b.colour][Math.min(2, Math.floor(Math.abs(Math.sin(b.flip)) * 3))], b.x, b.y, Math.cos(b.a) * size, Math.sin(b.a) * size);
  }
};
