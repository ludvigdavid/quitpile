/** One piece of confetti: where it is, how far it has turned and how well it shows at even steps in time. */
export type Piece = { w: number; h: number; round: boolean; color: string; time: number; path: { x: number; y: number; turn: number; flip: number; fade: number }[]; /** When each step is, 0 to 1. Empty when they are even. */ at?: number[] };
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
/** Pieces of something that bursts: out from the middle in every direction, quickly slowed down by the air, and then falling. */
export const blast = (n: number, paper: string[]): Piece[] => Array.from({ length: n }, (_, i) => {
  const r = Math.random, torn = i % 3 === 0, a = ((i + r()) / n) * 2 * Math.PI * 7, far = 90 + 330 * Math.sqrt(r()), time = 1.5 + r() * 1.1, spin = (r() - 0.5) * 1400, flips = 2 + r() * 4, size = torn ? 12 + r() * 16 : 7 + r() * 7, round = !torn && i % 4 === 0;
  return { w: size, h: round ? size : size * (0.45 + r() * 0.7), round, color: torn ? paper[i % paper.length] : COLORS[i % COLORS.length], time, path: Array.from({ length: STEPS + 1 }, (_, k) => {
    const p = (k / STEPS) ** 1.5, t = p * time, out = 1 - Math.exp(-7 * t); // more steps at the start, where it is fast
    return { x: Math.sin(a) * far * out + Math.sin(t * 5 + i) * 10 * p, y: -Math.cos(a) * far * 1.25 * out + 210 * t * t, turn: spin * p, flip: Math.cos(flips * t * 3), fade: p > 0.7 ? (1 - p) / 0.3 : 1 };
  }), at: Array.from({ length: STEPS + 1 }, (_, k) => (k / STEPS) ** 1.5) };
});
