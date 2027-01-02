// Badges for time, money, cigarettes, days in a row and the body. Nothing is stored: what is unlocked always follows from the save, so Undo or another quit date
// can never leave one behind that isn't earned. Earlier times without smoking count too, so "I smoked" takes none away.
import { left as healthLeft, stepsFor } from './health.ts';
import { rows } from './stats.ts';
import { addDays, addMonths, addWholeDays, habitNow, key, midnight, money, notSmoked, notVaped, number, parse, saved, until, wholeDays, type Save } from './time.ts';
import { THINGS, words } from './words.ts';

export type Kind = 'time' | 'money' | 'cigarettes' | 'vapes' | 'row' | 'body';
/** How hard something is to reach: 1 marking today and badges under a month, 2 from a month, 3 from three months, 4 from a year, or about as much money and cigarettes. 0 is all else. */
export type Hard = 0 | 1 | 2 | 3 | 4;
export type Badge = { id: string; kind: Kind; /** 1 to 3: more is finer. */ rank: number; /** Which trumpet it gets. */ hard: Hard; /** On the badge itself: a number and a word, or an icon. */ big?: string; small?: string; icon?: string; name: string; text: string; /** 0 to 1. */ part: number; left: string; /** Days left, as far as they can be known; 0 when it is unlocked. */ ahead: number; /** The day it was unlocked. */ on?: string };
const DAY = 864e5, MONTH = 30.44;
export const byDays = (d: number): Hard => (d < 28 ? 1 : d < 84 ? 2 : d < 365 ? 3 : 4);
const LONG = { day: 1, week: 7, month: 30.5, year: 365.25 };
const TIME: [n: number, unit: 'day' | 'week' | 'month' | 'year'][] = [[1, 'day'], [3, 'day'], [1, 'week'], [2, 'week'], [1, 'month'], [2, 'month'], [3, 'month'], [100, 'day'], [6, 'month'], [9, 'month'], [1, 'year'], [500, 'day'], [2, 'year'], [1000, 'day'], [3, 'year'], [5, 'year'], [10, 'year'], [20, 'year']];
const MONEY = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000], CIGARETTES = [20, 100, 250, 500, 1000, 2500, 5000, 10000, 25000], VAPES = [1, 3, 5, 10, 25, 50, 100, 250, 500], ROW = [3, 7, 14, 30, 100, 365];
const many = (n: number, w: string) => `${number(n)} ${w}${n === 1 ? '' : 's'}`, short = (n: number) => (n < 1000 ? String(n) : `${n / 1000}k`);
const daysLeft = (d: number) => { const n = Math.max(1, Math.ceil(d - 0.01)); return n < 61 ? `${many(n, 'day')} left` : n < 730 ? `${many(Math.ceil(n / MONTH), 'month')} left` : `${many(Math.ceil(n / 365.25), 'year')} left`; };
/** When something that only grows first reached goal, to the minute. */
const when = (s: Save, end: number, goal: number, count: (s: Save, now: number) => number) => {
  const runs = [...s.past, [s.since, end] as [number, number]], at = (t: number) => count({ ...s, since: t, past: runs.filter(r => r[0] < t).map(([a, b]) => [a, Math.min(b, t)]) }, t);
  let a = runs[0][0], b = end; while (b - a > 6e4) { const m = (a + b) / 2; if (at(m) >= goal - 1e-6) b = m; else a = m; } return b;
};
export const badges = (s: Save, now: number): Badge[] => {
  const end = Math.max(s.since, until(s, now)), today = key(new Date(now)), begun = s.since <= now, wait = Math.max(0, (s.since - now) / DAY), out: Badge[] = [], first = (t: number) => { const k = key(new Date(t)); return k < today ? k : today; };
  const runs = [...s.past.filter(([a, b]) => b - a >= DAY), ...(wholeDays(s, now) ? [[s.since, end] as [number, number]] : [])].map(([a, b]) => [midnight(a), midnight(b)]);
  for (const [n, unit] of TIME) {
    const to = (a: number) => (unit === 'day' || unit === 'week' ? addWholeDays(a, unit === 'week' ? n * 7 : n) : addMonths(a, unit === 'year' ? n * 12 : n)), run = runs.find(([a, b]) => to(a) <= b), a = midnight(s.since), goal = to(a);
    const day = run && addDays(key(new Date(to(run[0]))), -1); // a marked day counts at once, otherwise the next midnight does
    out.push({ id: `time-${n}-${unit}`, kind: 'time', rank: unit === 'year' || n === 1000 ? 3 : unit === 'month' || n > 99 ? 2 : 1, hard: byDays(n * LONG[unit]), big: short(n), small: n === 1 ? unit : unit + 's', name: many(n, unit), text: `${many(n, unit)} without ${words(s).without}.`, part: run ? 1 : begun ? Math.min(0.999, Math.max(0, (end - s.since) / (goal - s.since))) : 0, left: daysLeft((goal - Math.max(a, runs.at(-1)?.[1] ?? 0, midnight(now))) / DAY), ahead: run ? 0 : Math.round((goal - (begun ? Math.max(midnight(now), midnight(end)) : midnight(now))) / DAY), on: day && (s.days[day] ? day : first(parse(addDays(day, 1)).getTime())) });
  }
  const h = habitNow(s), grows = (kind: Kind, goals: number[], count: (s: Save, now: number) => number, perDay: number, what: (n: number) => Partial<Badge> & { name: string; text: string }) => {
    const c = begun || s.past.length ? count(s, end) : 0;
    goals.forEach((g, i) => { const done = c >= g - 1e-6; out.push({ id: `${kind}-${i + 1}`, kind, rank: i > 6 ? 3 : i > 3 ? 2 : 1, hard: i < 3 ? 1 : i < 5 ? 2 : i < 7 ? 3 : 4, big: short(g), part: done ? 1 : Math.min(0.999, c / g), left: daysLeft((g - c) / perDay), ahead: done ? 0 : (g - c) / perDay + wait, on: done ? first(when(s, end, g, count)) : undefined, ...what(g) }); });
  };
  if (h) {
    const k = s.currency === 'kr' || s.currency === 'zł' ? 1 : 0.1, perDay = (h.perDay * h.packPrice) / h.perPack;
    grows('money', MONEY.map(n => n * k), saved, perDay, n => ({ small: s.currency, name: money(n, s.currency), text: `${money(n, s.currency)} saved by not ${words(s).without}.` }));
    // After a change from one to the other, those she has from before stay
    const cigarettes = (perDay: number) => grows('cigarettes', CIGARETTES, notSmoked, perDay, n => ({ icon: 'nosmoke', name: number(n), text: `${number(n)} cigarettes not smoked.` })), vapes = (perDay: number) => { const [it, them] = THINGS[s.habits.findLast(x => x.vape)?.vape ?? 'disposable']; grows('vapes', VAPES, notVaped, perDay, n => ({ icon: 'novape', name: `${number(n)} ${n === 1 ? it : them}`, text: `${number(n)} ${n === 1 ? it : them} not used.` })); };
    const vape = s.quit === 'vape'; if (vape ? h.vape : s.habits.some(x => x.vape)) vapes(h.perDay); if (!vape || s.habits.some(x => !x.vape)) cigarettes(h.perDay);
    for (let i = out.length - 1; i >= 0; i--) if (out[i].kind === (vape ? 'cigarettes' : 'vapes') && !out[i].on) out.splice(i, 1);
  }
  const row = rows(s, today), reached: Record<number, string> = {}; let run = 0, last = '';
  for (const d of Object.keys(s.days).sort()) { run = last && addDays(last, 1) === d ? run + 1 : 1; last = d; reached[run] ??= d; }
  ROW.forEach((n, i) => out.push({ id: `row-${n}`, kind: 'row', rank: i > 4 ? 3 : i > 2 ? 2 : 1, hard: byDays(n), icon: 'flame', big: String(n), name: many(n, 'day'), text: `${n} ${words(s).free.toLowerCase()} days marked in a row.`, part: row.most >= n ? 1 : row.now / n, left: `${many(n - row.now, 'day')} to mark`, ahead: row.most >= n ? 0 : n - row.now + Math.ceil(wait), on: reached[n] }));
  const real = Math.max(0, now - s.since);
  for (const x of stepsFor(s)) { const r = [...s.past, [s.since, now] as const].find(([a, b]) => b - a >= x.day * DAY); out.push({ id: `body-${x.id}`, kind: 'body', rank: x.day > 700 ? 3 : x.day > 27 ? 2 : 1, hard: byDays(x.day), icon: x.icon, name: x.name, text: `${x.text} 100% is ${x.full}. It is time passed, not a measurement of you; Statistics has the source.`, part: r ? 1 : Math.min(0.999, real / (x.day * DAY)), left: healthLeft(x, real), ahead: r ? 0 : x.day - real / DAY + wait, on: r && key(new Date(r[0] + x.day * DAY)) }); }
  return out;
};
/** Its name where the group it belongs to can't be seen: "3 days in a row" next to "3 days". */
export const fullName = (b: Badge) => b.name + ({ time: '', body: '', money: ' saved', cigarettes: ' not smoked', vapes: ' not used', row: ' in a row' })[b.kind];
/** The one to show when several are unlocked at once. */
export const finest = (all: Badge[]) => [...all].sort((a, b) => Number(b.kind === 'time') - Number(a.kind === 'time') || b.rank - a.rank || all.indexOf(b) - all.indexOf(a))[0];
