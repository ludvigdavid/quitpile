// Everything on the statistics page that isn't about health: a value, the next round number and how far it is there.
import { addDays, costPerDay, counted, firstDay, habitNow, inWords, key, longest, money, notSmoked, notVaped, number, parse, saved, until, wholeDays, type Save } from './time.ts';
import { THINGS, words } from './words.ts';

export type Stat = { id: string; icon: 'sun' | 'calendar' | 'flame' | 'coin' | 'nosmoke' | 'novape' | 'clock' | 'trophy' | 'star'; name: string; value: string; /** 0 to 1. */ part: number; goal: string; lines: [name: string, value: string][]; note?: string };
const UNITS = [1, 3, 5, 10, 15, 25, 50, 75, 100, 150, 250, 500, 1000];
const ROUND = [1, 2.5, 5], MINUTES = 6, LENGTH = 8.4; // minutes and centimetres a cigarette, said on the page because they are guesses
/** The first round number above n: 100, 250, 500, 1 000 … */
export const above = (n: number, least: number) => { for (let k = least; ; k *= 10) for (const r of ROUND) if (k * r > n) return k * r; };
const DAYS = [1, 3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 250, 300, 365, 500, 750, 1000];
const daysAbove = (n: number) => DAYS.find(d => d > n) ?? (Math.floor(n / 500) + 1) * 500;
const days = (n: number) => `${number(n)} ${n === 1 ? 'day' : 'days'}`;
/** Marked days in a row up to today, or to yesterday as long as today isn't marked, and the most ever. */
export const rows = (s: Save, today: string) => {
  let now = 0, most = 0, run = 0, last = ''; for (let d = s.days[today] ? today : addDays(today, -1); s.days[d]; d = addDays(d, -1)) now++;
  for (const d of Object.keys(s.days).sort()) { run = last && addDays(last, 1) === d ? run + 1 : 1; most = Math.max(most, run); last = d; }
  return { now, most };
};
export const monthMarks = (s: Save, month: string, today: string) => {
  const first = firstDay(s), all = Array.from({ length: 31 }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`).filter(d => key(parse(d)) === d && d >= first && d <= today); return { marked: all.filter(d => s.days[d]).length, of: all.length };
};
export const stats = (s: Save, now: number): Stat[] => {
  if (s.since > now) return [];
  const at = until(s, now), n = wholeDays(s, now), today = key(new Date(now)), h = habitNow(s), out: Stat[] = [], goal = daysAbove(n), row = rows(s, today), marked = Object.keys(s.days).length, rowGoal = daysAbove(row.now);
  out.push({ id: 'days', icon: 'sun', name: `${words(s).free} days`, value: number(n), part: n / goal, goal: `Next: ${days(goal)}`, lines: [['Hours', number((at - s.since) / 36e5)], ['Minutes', number((at - s.since) / 6e4)], ['Longest time', inWords(longest(s, now))], ...(s.past.length ? [['Started again', s.past.length === 1 ? 'Once' : `${s.past.length} times`] as [string, string]] : [])] });
  const q = new Date(s.since), day = new Date(now), turn = (k: number) => new Date(q.getFullYear() + k, q.getMonth(), q.getDate()).getTime(), year = (() => { let y = day.getFullYear() - q.getFullYear(); if (turn(y) > at) y--; return y; })();
  out.push({ id: 'year', icon: 'star', name: year ? `Year ${year + 1}` : 'The first year', value: days(Math.ceil((turn(year + 1) - at) / 864e5 - 0.05)) + ' left', part: Math.max(0, at - turn(year)) / (turn(year + 1) - turn(year)), goal: `Next: ${year + 1} ${year ? 'years' : 'year'}`, lines: [['You quit', q.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })], ['Next anniversary', new Date(turn(year + 1)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })]] });
  if (h) {
    const m = saved(s, at), v = notVaped(s, at), c = notSmoked(s, at), mg = above(m, 100), cg = above(c, 100), t = (c * MINUTES) / 60, tg = above(t, 10), cur = (x: number) => money(x, s.currency), d = costPerDay(h);
    out.push({ id: 'money', icon: 'coin', name: 'Money saved', value: cur(m), part: m / mg, goal: `Next: ${cur(mg)}`, lines: [['A week', cur(d * 7)], ['A month', cur((d * 365) / 12)], ['A year', cur(d * 365)], ['In five years', cur(d * 365 * 5)]] });
    if (s.quit === 'vape') { const vg = UNITS.find(u => u > v + 1e-6) ?? (Math.floor(v / 1000) + 1) * 1000, [, them] = THINGS[h.vape ?? 'disposable']; if (h.vape) out.push({ id: 'vapes', icon: 'novape', name: `${them[0].toUpperCase() + them.slice(1)} not used`, value: number(v), part: v / vg, goal: `Next: ${number(vg)}`, lines: [['A month', (h.perDay * 365 / 12).toFixed(1)], ['A year', number(h.perDay * 365)]] }); }
    else out.push({ id: 'cigarettes', icon: 'nosmoke', name: 'Cigarettes not smoked', value: number(c), part: c / cg, goal: `Next: ${number(cg)}`, lines: [['Packs', number(c / h.perPack)], ['A year', number(h.perDay * 365)], ['End to end', c * LENGTH < 1e5 ? `${number((c * LENGTH) / 100)} m` : `${((c * LENGTH) / 1e5).toFixed(1)} km`]], note: `Counted with ${LENGTH} cm a cigarette.` });
    if (s.quit !== 'vape') out.push({ id: 'time', icon: 'clock', name: 'Time not spent smoking', value: t < 48 ? `${number(t)} ${Math.floor(t) === 1 ? 'hour' : 'hours'}` : days(Math.floor(t / 24)), part: t / tg, goal: `Next: ${number(tg)} hours`, lines: [['Hours', number(t)], ['A day', `${number(h.perDay * MINUTES)} min`], ['A year', days(Math.floor((h.perDay * MINUTES * 365) / 1440))]], note: `Counted with ${MINUTES} minutes a cigarette.` });
  }
  out.push({ id: 'row', icon: 'flame', name: 'Marked days in a row', value: number(row.now), part: row.now / rowGoal, goal: `Next: ${days(rowGoal)}`, lines: [['Most in a row', days(row.most)], ['Marked in all', days(marked)]] });
  if (s.past.length) { const best = Math.max(...s.past.map(([a, b]) => b - a)), mine = at - s.since; out.push({ id: 'longest', icon: 'trophy', name: 'Your longest time', value: inWords(longest(s, now).slice(0, 2)), part: Math.min(1, mine / best), goal: mine < best ? `${days(Math.ceil((best - mine) / 864e5))} to beat it` : 'This is it', lines: [['Now', inWords(counted(s, now))]] }); }
  return out;
};
