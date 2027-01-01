// How the pile is built up. One coin is 1 krona (or euro, dollar…). Only the newest coins move; the older ones lie still
// underneath. Up to LITERAL coins every single one is drawn. After that we see the heap from the front, so more and more
// coins are hidden behind, and the visible ones get smaller, as if the camera moves back.
export const LITERAL = 600;
export const MOVING = 150; // standard limit for coins that move at the same time

export const visible = (coins: number) => coins <= LITERAL ? coins : Math.min(1100, Math.round(LITERAL * (coins / LITERAL) ** 0.13));

export type Layout = { moving: number; still: number; r: number };
/** w: width, high: how tall the pile may get on average. Coins that move need more room than those lying on each other. */
export const layout = (coins: number, limit: number, w: number, high: number): Layout => {
  const n = Math.max(0, Math.floor(coins)), moving = Math.min(n, limit), still = Math.max(0, visible(n) - moving);
  const r = Math.sqrt((w * high) / Math.max(1, 3.75 * moving + 1.65 * still));
  return { moving, still, r: Math.max(2.5, Math.min(17, r)) };
};

export type Still = { x: number; y: number; a: number; tilt: number };
/** The heap's outline: higher in the middle, 1 on average. x from 0 to 1. */
export const outline = (x: number) => 1.24 - 0.72 * (2 * x - 1) ** 2;

const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Exactly n coins lying in a heap, the back ones first. y is the height over the floor. The same r always gives the same places, so the heap grows from the top. */
export const heap = (n: number, r: number, w: number): { coins: Still[]; height: number } => {
  if (!n) return { coins: [], height: 0 };
  const all: (Still & { level: number })[] = [], cols = Math.ceil(w / r / 1.32) + 1, rows = Math.ceil((n / cols) * 2.2) + 6;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k = j * 1009 + i, x = Math.max(r * 0.7, Math.min(w - r * 0.7, (i + (j % 2) / 2) * r * 1.32 + (rnd(k) - 0.5) * r * 0.5)), y = r * 0.95 + j * r * 1.25 + (rnd(k + 0.5) - 0.5) * r * 0.5;
    all.push({ x, y: Math.max(r * 0.95, y), a: (rnd(k + 0.25) - 0.5) * 1.8, tilt: Math.floor(rnd(k + 0.75) * 4), level: y / outline(x / w) });
  }
  all.sort((a, b) => a.level - b.level);
  const coins = all.slice(0, n), height = coins[coins.length - 1].level;
  return { coins: coins.sort((a, b) => b.y - a.y), height };
};
