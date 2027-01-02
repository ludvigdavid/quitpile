/** One piece of confetti: where it is, how far it has turned and how well it shows at even steps in time. */
export type Piece = { w: number; h: number; round: boolean; color: string; time: number; path: { x: number; y: number; turn: number; flip: number; fade: number }[] };
const STEPS = 14;
export const COLORS = ['#FF4D5E', '#FF9230', '#FFD23C', '#35C971', '#1FC1C9', '#3D8BFF', '#8A5CF6', '#FF6FB5'];
/** Pieces thrown up from a button that is width wide, and falling. */
export const pieces = (n: number, width: number): Piece[] => Array.from({ length: n }, (_, i) => {
  const r = Math.random, from = (r() - 0.5) * width * 0.8, side = from * 0.9 + (r() - 0.5) * 190, up = 560 + r() * 520, time = 1.9 + r() * 0.9, spin = (r() - 0.5) * 900, flips = 2 + r() * 4, sway = 8 + r() * 14, size = 8 + r() * 6, round = i % 4 === 0;
  return { w: size, h: round ? size : size * (0.5 + r() * 0.9), round, color: COLORS[i % COLORS.length], time, path: Array.from({ length: STEPS + 1 }, (_, k) => {
    const p = k / STEPS, t = p * time, out = 1 - Math.exp(-2.6 * t); // the air slows it down
    return { x: from + side * out + Math.sin(t * 5 + i) * sway * p, y: -up * 0.62 * out + 230 * t * t, turn: spin * p, flip: Math.cos(flips * t * 3), fade: p > 0.72 ? (1 - p) / 0.28 : 1 };
  }) };
});
