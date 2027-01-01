// How the money moves. Plain numbers, so a new feel needs no new code.
// A 1 krona coin is 19.5 mm wide and about 34 points on the screen, so gravity true to that size would be about 17 times
// Matter's own. That is too fast to follow, and Matter's own looks like falling through water. These lie in between.
export type Feel = { /** Gravity, 1 is Matter's own. */ pull: number; /** How much of its speed a coin keeps in its first bounce. */ bounce: number; /** What is left of the bounce after each hit: low means it settles at once. */ keep: number; spin: number; /** How long a full rain lasts, in ms. */ rain: number };
export const FEELS = {
  Heavy: { pull: 2.6, bounce: 0.36, keep: 0.35, spin: 1, rain: 1900 },
  Bouncy: { pull: 1.9, bounce: 0.58, keep: 0.6, spin: 1.25, rain: 2000 },
  Calm: { pull: 1.35, bounce: 0.24, keep: 0.3, spin: 0.75, rain: 2700 },
} satisfies Record<string, Feel>;
export type FeelName = keyof typeof FEELS;
export const FEEL_NAMES = Object.keys(FEELS) as FeelName[];
export const STANDARD: FeelName = 'Heavy';

/** When each of n coins falls, in ms from the first: a few alone, then a downpour, then fewer again, and the last one by itself. */
export const schedule = (n: number, full: number): number[] => {
  if (n < 2) return n ? [0] : [];
  const long = full * Math.min(1, 0.3 + n / 70), out: number[] = [];
  for (let i = 0; i < n - 1; i++) { const u = i / Math.max(1, n - 2); out.push(long * (u + Math.sin(2 * Math.PI * u) * 0.125)); }
  out.push(out[n - 2] + 480);
  return out;
};
