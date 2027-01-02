// The shapes of the reward pop-up, for the one that moves (Surprise.tsx) and the picture of it (snapshot.web.ts).
/** Rays, 100 by 100. */
export const SUN = Array.from({ length: 14 }, (_, i) => { const at = (k: number) => { const a = ((i + k) / 14) * 2 * Math.PI; return `${(50 + 50 * Math.sin(a)).toFixed(2)} ${(50 - 50 * Math.cos(a)).toFixed(2)}`; }; return `M50 50L${at(-0.24)}L${at(0.24)}Z`; }).join('');
/** On the lid, 120 by 120. */
export const BOW = 'M60 33C46 33 32 29 35 17C38 6 55 11 60 33C65 11 82 6 85 17C88 29 74 33 60 33Z';
/** What the pop-up says. */
export type Opened = { text: string; line: string; badge?: import('../engine/badges').Badge };
