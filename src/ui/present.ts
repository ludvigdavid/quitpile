// The shapes of the reward pop-up, for the one that moves (Surprise.tsx) and the picture of it (snapshot.web.ts).
import { mix } from './theme';
/** Rays, 100 by 100. */
export const SUN = Array.from({ length: 14 }, (_, i) => { const at = (k: number) => { const a = ((i + k) / 14) * 2 * Math.PI; return `${(50 + 50 * Math.sin(a)).toFixed(2)} ${(50 - 50 * Math.cos(a)).toFixed(2)}`; }; return `M50 50L${at(-0.24)}L${at(0.24)}Z`; }).join('');
/** What shoots out when it bursts: long and short thin streaks, 100 by 100. */
export const STREAKS = Array.from({ length: 22 }, (_, i) => { const a = ((i + (i % 3) * 0.2) / 22) * 2 * Math.PI, far = [50, 36, 44][i % 3], p = (r: number, k: number) => `${(50 + r * Math.sin(a + k)).toFixed(2)} ${(50 - r * Math.cos(a + k)).toFixed(2)}`; return `M${p(17, 0)}L${p(far - 5, -0.022)}L${p(far, 0)}L${p(far - 5, 0.022)}Z`; }).join('');
/** The present, 120 by 120, as filled shapes from the back to the front: the box, and the lid with its bow. Ribbon and bow are the same gold, which shows on every accent and on both white and dark, and nothing has an outline. */
export const present = (fill: string) => {
  const ribbon = '#FFC93F', fold = '#EBA51F', knot = '#FFDB78', lid = mix('#FFFFFF', fill, 0.8), loop = (x: (n: number) => number) => [
    { d: `M${x(0)} 33C${x(6)} 16 ${x(22)} 3 ${x(33)} 9C${x(44)} 16 ${x(36)} 33 ${x(0)} 33Z`, color: ribbon }, { d: `M${x(9)} 28.500C${x(13)} 19.500 ${x(22)} 12.500 ${x(28)} 15.500C${x(34)} 19.500 ${x(28)} 28 ${x(9)} 28.500Z`, color: fold }];
  return {
    box: [{ d: 'M24 46H96A4 4 0 0 1 100 50V101A11 11 0 0 1 89 112H31A11 11 0 0 1 20 101V50A4 4 0 0 1 24 46Z', color: fill }, { d: 'M51 46H69V112H51Z', color: ribbon }],
    lid: [...loop(n => 60 - n), ...loop(n => 60 + n), { d: 'M20 32H100A7 7 0 0 1 107 39V47A7 7 0 0 1 100 54H20A7 7 0 0 1 13 47V39A7 7 0 0 1 20 32Z', color: lid }, { d: 'M51 32H69V54H51Z', color: ribbon }, { d: 'M57.500 22H62.500A5.500 5.500 0 0 1 68 27.500V30.500A5.500 5.500 0 0 1 62.500 36H57.500A5.500 5.500 0 0 1 52 30.500V27.500A5.500 5.500 0 0 1 57.500 22Z', color: knot }],
  };
};
/** What the pop-up says. */
export type Opened = { text: string; line: string; badge?: import('../engine/badges').Badge };
