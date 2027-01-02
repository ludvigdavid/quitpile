// The time without smoking, and what is saved. No React here.
import type { Reward } from './rewards.ts';
export type Habit = { /** From when it counts, in ms. */ from: number; perDay: number; packPrice: number; perPack: number; /** Set when it is a vape. Then perDay is the part of one that goes in a day, and perPack is 1. */ vape?: Vape };
export type Vape = 'disposable' | 'pod' | 'bottle';
export type Save = {
  v: 2;
  /** When she quit, in ms. May lie ahead. The time runs by itself from here. */ since: number;
  /** Earlier times without smoking, each ended by "I smoked". Their money still counts. */ past: [from: number, to: number][];
  /** Days marked in the calendar. A mark on today counts the whole day in at once; other marks change no numbers. */ days: Record<string, true>; /** The day whose mark "I smoked" took away, in case that is undone. */ unmarked?: string;
  /** What she used to smoke. A new price counts from that moment. Empty until she fills it in. */ habits: Habit[];
  /** Empty for cigarettes. */ quit?: 'vape';
  /** A copy for trying out what is new. Kept apart, so the real save stays as it was (store.ts). */ beta?: true;
  currency: string; /** Names in src/ui/theme.ts and src/ui/taste.ts; empty for the usual. */ look: string; font: string; /** Empty follows the phone. */ theme?: 'light' | 'dark'; /** No sound with the confetti. */ quiet?: true; /** Badges that were there last time, so only new ones are celebrated. */ seen?: string[]; /** The parts under the large cell on the counter that she wants to see, in her order (home.ts). */ home?: string[]; /** The reward has had its place at the top of that order (home.ts). */ raised?: true; /** Written by someone for her, hidden until the days are there (rewards.ts). */ rewards?: Reward[]; /** In beta: the other list of rewards, for the one who uses the app. rewards is the tester's own there. */ hers?: Reward[]; /** In beta: hers can't be seen until the PIN is given, while she has the phone to write the tester's. */ locked?: true; /** In beta: whose badges and rewards show. Empty for hers. */ who?: 'mine'; /** In beta, and only on this phone: what to call the two. */ names?: { me: string; her: string }; /** Rewards are turned off for every phone: hidden, and none opens. */ paused?: true;
};
export type Unit = 'year' | 'month' | 'week' | 'day' | 'hour' | 'min' | 'sec';
export type Part = { n: number; unit: Unit };
const DAY = 864e5;

const pad = (n: number) => String(n).padStart(2, '0');
export const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k: string, n: number) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
/** A day and a time of day, in ms. */
export const moment = (day: string, hour: number, minute: number) => { const d = parse(day); d.setHours(hour, minute, 0, 0); return d.getTime(); };

/** The same day and time a number of months later. The 31st becomes the last day of a shorter month. */
export const addMonths = (t: number, n: number) => {
  const a = new Date(t), d = new Date(a.getFullYear(), a.getMonth() + n, 1, a.getHours(), a.getMinutes(), a.getSeconds(), a.getMilliseconds());
  d.setDate(Math.min(a.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return d.getTime();
};
export const addWholeDays = (t: number, n: number) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); }; // also right when the clocks change

/** What to show in big letters, the largest part first. The first hour counts seconds, the first day minutes and the first week hours, so something always happens early on. */
export const parts = (from: number, to: number): Part[] => {
  if (to < from) [from, to] = [to, from];
  let months = (new Date(to).getFullYear() - new Date(from).getFullYear()) * 12 + new Date(to).getMonth() - new Date(from).getMonth();
  if (addMonths(from, months) > to) months--;
  const left = addMonths(from, months);
  let days = Math.round((to - left) / DAY);
  if (addWholeDays(left, days) > to) days--;
  const rest = to - addWholeDays(left, days), hours = Math.floor(rest / 36e5), min = Math.floor(rest / 6e4) % 60;
  if (!months && !days) return hours ? [{ n: hours, unit: 'hour' }, { n: min, unit: 'min' }] : [{ n: min, unit: 'min' }, { n: Math.floor(rest / 1000) % 60, unit: 'sec' }];
  if (!months && days < 7) return [{ n: days, unit: 'day' }, { n: hours, unit: 'hour' }];
  const all: Part[] = [{ n: Math.floor(months / 12), unit: 'year' }, { n: months % 12, unit: 'month' }, { n: Math.floor(days / 7), unit: 'week' }, { n: days % 7, unit: 'day' }];
  return all.filter(p => p.n);
};
export const word = ({ n, unit }: Part) => (unit === 'min' || unit === 'sec' || n === 1 ? unit : unit + 's');
export const inWords = (p: Part[]) => p.filter((x, i) => x.n || (p.length === 1 && !i)).map(x => `${x.n} ${word(x)}`).join(', ') || '0 min';

export const start = (since: number): Save => ({ v: 2, since, past: [], days: {}, habits: [], currency: 'kr', look: '', font: '' });
export const midnight = (t: number, days = 0) => moment(addDays(key(new Date(t)), days), 0, 0);
/** Until when money and cigarettes count: now, or the end of today once today is marked. */
export const until = (s: Save, now: number) => (s.since <= now && s.days[key(new Date(now))] ? midnight(now, 1) : now);
/** From the first day on whole calendar days count, so a mark on today gives exactly one more and midnight catches up with it. */
const span = (from: number, to: number, whole: boolean): Part[] => {
  const a = midnight(from), b = midnight(to);
  return to < from || a === b || (!whole && to - from < DAY) ? parts(from, to) : parts(a, b).filter(p => p.n);
};
/** What stands in big letters. Lower than before only when a mark is taken back. */
export const counted = (s: Save, now: number) => span(s.since, until(s, now), !!s.days[key(new Date(s.since))] || until(s, now) !== now);
/** The cells: years, months, weeks and days, also those that are 0. */
export const cells = (s: Save, now: number) => { const big = counted(s, now); return (['year', 'month', 'week', 'day'] as const).map(unit => ({ unit, n: big.find(p => p.unit === unit)?.n ?? 0 })); };
/** All whole days, a marked today included. */
export const wholeDays = (s: Save, now: number) => (s.since > now || counted(s, now).some(p => p.unit === 'hour' || p.unit === 'sec') ? 0 : Math.round((midnight(until(s, now)) - midnight(s.since)) / DAY));
/** The clock under the cells. They count days, and this is the time without smoking today, from midnight or from when she quit; so a press never makes it untrue, and it starts over with each new day. Before the first day is counted it is all the time there is. */
export const clock = (s: Save, now: number): { h: string; m: string; s: string; what: string } => {
  const ahead = s.since > now, none = !ahead && !wholeDays(s, now), rest = ahead ? parts(now, s.since) : [], t = Math.floor((ahead ? (s.since - now) % DAY : now - (none ? s.since : Math.max(s.since, midnight(now)))) / 1000);
  return { h: pad(Math.floor(t / 3600)), m: pad(Math.floor(t / 60) % 60), s: pad(t % 60), what: ahead ? (rest.some(p => p.unit === 'hour' || p.unit === 'sec') && rest[0].unit !== 'day' ? 'until you quit' : 'and some days until you quit') : none ? 'since you quit' : 'today' };
};
/** The longest time without smoking, this one included. */
export const longest = (s: Save, now: number): Part[] => {
  const best = s.past.reduce<readonly [number, number]>((m, p) => (p[1] - p[0] > m[1] - m[0] ? p : m), [0, 0]);
  return until(s, now) - s.since >= best[1] - best[0] ? counted(s, now) : span(best[0], best[1], false);
};
/** "I smoked", and she wants to start again from now. */
export const again = (s: Save, now: number): Save => {
  const today = key(new Date(now)), { [today]: had, ...days } = s.days;
  return { ...s, since: now, past: [...s.past, [s.since, now]], days, unmarked: had && today };
};
/** For a day after starting again it can be taken back. */
export const canUndo = (s: Save, now: number) => s.past.at(-1)?.[1] === s.since && now - s.since < DAY;
export const undo = (s: Save): Save => {
  const { unmarked, ...rest } = s;
  return s.past.length ? { ...rest, since: s.past.at(-1)![0], past: s.past.slice(0, -1), days: unmarked ? { ...s.days, [unmarked]: true } : s.days } : s;
};
/** Another quit time. Earlier times may not overlap it. */
export const quitAt = (s: Save, since: number): Save => ({ ...s, since, past: s.past.filter(([a]) => a < since).map(([a, b]) => [a, Math.min(b, since)]), ...(s.rewards ? { rewards: s.rewards.map(r => ({ ...r, ...(r.skip ? { skip: [r.skip[0], r.skip[1] === s.since ? since : r.skip[1]] as [number, number] } : {}), ...(r.log ? { log: r.log.map(([d, at, from]): [string, number, number] => [d, at, from === s.since ? since : from]) } : {}) })) } : {}) });
export const mark = (s: Save, day: string): Save => { const days = { ...s.days }; if (days[day]) delete days[day]; else days[day] = true; return { ...s, days }; };
/** The first day that can be marked. */
export const firstDay = (s: Save) => key(new Date(Math.min(s.since, ...s.past.map(p => p[0]))));

export const CURRENCIES = ['kr', '€', '$', '£', 'zł', 'CHF'] as const;
export const habitNow = (s: Save) => s.habits.at(-1);
/** The first answer counts from the start, later ones from now on, unless she wants everything counted again. */
export const setHabit = (s: Save, h: Omit<Habit, 'from'>, now: number, all = false): Save => ({ ...s, habits: s.habits.length && !all ? [...s.habits, { ...h, from: now }] : [{ ...h, from: 0 }] });
export const costPerDay = (h: Omit<Habit, 'from'>) => (h.perDay * h.packPrice) / h.perPack;
/** Adds up something per day over all time without smoking. */
const sum = (s: Save, now: number, perDay: (h: Habit) => number) => [...s.past, [s.since, now] as const].reduce((all, [a, b]) => all + s.habits.reduce((n, h, i) => {
  const from = Math.max(a, h.from), to = Math.min(b, s.habits[i + 1]?.from ?? Infinity); return to > from ? n + ((to - from) / DAY) * perDay(h) : n;
}, 0), 0);
export const saved = (s: Save, now: number) => sum(s, now, costPerDay);
export const notSmoked = (s: Save, now: number) => sum(s, now, h => (h.vape ? 0 : h.perDay));
export const notVaped = (s: Save, now: number) => sum(s, now, h => (h.vape ? h.perDay : 0));
/** Whole amounts, with a thin space between the thousands. */
export const number = (n: number) => String(Math.floor(n + 1e-6)).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
export const money = (n: number, cur: string) => (cur === 'kr' || cur === 'zł' || cur === 'CHF' ? `${number(n)}\u00a0${cur}` : cur + number(n));
export const readNumber = (t: string) => { const n = Number(t.replace(/\s/g, '').replace(',', '.')); return t.trim() && Number.isFinite(n) && n > 0 && n < 1e6 ? n : null; };

/** Reads what is stored. Up to 0.8.1 the app was a piggy bank (v 1), where each day had to be checked. */
export const upgrade = (raw: unknown): Save | null => {
  const s = raw as (Partial<Omit<Save, 'v' | 'days' | 'habits'>> & { v?: number; quitDate?: string; days?: Record<string, unknown>; habits?: (Omit<Habit, 'from'> & { from: string | number })[] }) | null;
  if (s?.v === 2 && Number.isFinite(s.since)) return { ...start(s.since!), ...(s as Partial<Save>) } as Save;
  if (s?.v !== 1 || !/^\d{4}-\d\d-\d\d$/.test(s.quitDate ?? '')) return null;
  const habits = (s.habits ?? []).map(({ perDay, packPrice, perPack, from }, i) => ({ perDay, packPrice, perPack, from: i ? moment(String(from), 0, 0) : 0 }));
  return { ...start(moment(s.quitDate!, 0, 0)), habits, currency: s.currency ?? 'kr', days: Object.fromEntries(Object.entries(s.days ?? {}).filter(([, v]) => v === 'free').map(([d]) => [d, true as const])) };
};
