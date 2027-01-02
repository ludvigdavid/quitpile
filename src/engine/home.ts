// What lies under the large cell on the counter, in her order. Money can only be shown or hidden: it has its place right under the button.
import type { Save } from './time.ts';
export const PARTS = ['money', 'reward', 'health', 'badge', 'row', 'units', 'days', 'year', 'time'] as const;
export type PartId = (typeof PARTS)[number];
const USUAL: PartId[] = ['money', 'reward', 'health', 'badge', 'row'];
/** Rewards show once there is one. Time not spent smoking is only known for cigarettes, and both it and what wasn't used need an answer about her habit. */
const known = (s: Save, id: PartId) => (id === 'reward' ? !!s.rewards?.length : id === 'units' ? s.habits.length > 0 : id === 'time' ? s.habits.length > 0 && s.quit !== 'vape' : true);
export const home = (s: Save): { shown: PartId[]; hidden: PartId[] } => {
  const all = PARTS.filter(p => known(s, p)), shown = (s.home ?? USUAL).filter((p, i, a): p is PartId => all.includes(p as PartId) && a.indexOf(p) === i); return { shown, hidden: all.filter(p => !shown.includes(p)) };
};
/** Puts a part in another place, and leaves those alone that can't be shown right now. */
export const arrange = (s: Save, shown: PartId[]): Save => ({ ...s, home: [...shown, ...(s.home ?? USUAL).filter(p => PARTS.includes(p as PartId) && !known(s, p as PartId))] });
