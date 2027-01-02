// What lies under the large cell on the counter, in her order. Money can only be shown or hidden: it has its place right under the button.
import type { Save } from './time.ts';
export const PARTS = ['money', 'reward', 'health', 'badge', 'row', 'units', 'days', 'year', 'time'] as const;
export type PartId = (typeof PARTS)[number];
const USUAL: PartId[] = ['money', 'reward', 'health', 'badge', 'row'];
/** Rewards show once there is one. Time not spent smoking is only known for cigarettes, and both it and what wasn't used need an answer about her habit. */
const known = (s: Save, id: PartId) => (id === 'reward' ? !!s.rewards?.length && !s.paused : id === 'units' ? s.habits.length > 0 : id === 'time' ? s.habits.length > 0 && s.quit !== 'vape' : true);
export const home = (s: Save): { shown: PartId[]; hidden: PartId[] } => {
  const all = PARTS.filter(p => known(s, p)), shown = (s.home ?? USUAL).filter((p, i, a): p is PartId => all.includes(p as PartId) && a.indexOf(p) === i); return { shown, hidden: all.filter(p => !shown.includes(p)) };
};
/** Puts a part in another place, and keeps those that can't be shown right now: the reward first, so it comes at the top once there is one. */
export const arrange = (s: Save, shown: PartId[]): Save => { const rest = (s.home ?? USUAL).filter(p => PARTS.includes(p as PartId) && !known(s, p as PartId)); return { ...s, raised: true, home: [...rest.filter(p => p === 'reward'), ...shown, ...rest.filter(p => p !== 'reward')] }; };
/** Before 0.21.2 the reward ended up last when she had moved the others before there was one. Moves it to the top, once. */
export const raise = (s: Save): Save => {
  const i = s.home?.indexOf('reward') ?? -1; if (s.raised || !s.home || i < 1) return s;
  return s.home.slice(i + 1).some(p => known(s, p as PartId)) ? s : { ...s, raised: true, home: ['reward', ...s.home.filter(p => p !== 'reward')] };
};
