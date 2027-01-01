// What the pile consists of. One coin is one cigarette not smoked. Older coins are swapped for bigger things, so the
// screen never holds more than CAP objects, and the pile is always worth exactly the same number of cigarettes.
export type Kind = 'coin' | 'bill' | 'bag' | 'bar';
export type Pile = Record<Kind, number>;
export const WORTH: Pile = { coin: 1, bill: 20, bag: 200, bar: 2000 };
export const CAP = 150;
// Once a kind reaches max, it is swapped down to between keep and keep + 9 (coins: keep + 19).
const RULES: [Kind, Kind, number, number][] = [['coin', 'bill', 90, 70], ['bill', 'bag', 30, 20], ['bag', 'bar', 18, 8]];

export const compose = (cigarettes: number): Pile => {
  const p: Pile = { coin: Math.max(0, Math.floor(cigarettes)), bill: 0, bag: 0, bar: 0 };
  for (const [kind, up, max, keep] of RULES) {
    if (p[kind] < max) continue;
    const step = WORTH[up] / WORTH[kind], n = Math.floor((p[kind] - keep) / step);
    p[kind] -= n * step; p[up] += n;
  }
  // From about 50,000 cigarettes the bars take over, and some coins make room.
  if (count(p) > CAP) p.coin = Math.max(20, p.coin - (count(p) - CAP));
  p.bar = Math.min(p.bar, CAP - p.coin - p.bill - p.bag);
  return p;
};
export const count = (p: Pile) => p.coin + p.bill + p.bag + p.bar;
export const worth = (p: Pile) => (Object.keys(p) as Kind[]).reduce((a, k) => a + p[k] * WORTH[k], 0);
