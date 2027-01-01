// All rules about days and money. Days are local dates written YYYY-MM-DD, so they compare and sort as text.
export type Status = 'free'; // a day is smoke-free or simply left empty
export type Habit = { from: string; perDay: number; packPrice: number; perPack: number };
export type Goal = { name: string; amount: number };
/** For testing. The extra coins are shown on Home but never count as savings. */
export type Beta = { coins: number; /** The background being tried, see src/back/Backdrop.tsx. */ back?: string };
export type Save = {
  v: 1;
  quitDate: string;
  habits: Habit[]; // sorted by from; each one counts from its own day until the next
  days: Record<string, Status>;
  goal: Goal | null;
  currency: string;
  reminder: { on: boolean; hour: number; minute: number };
  sound: boolean;
  haptics: boolean;
  beta?: Beta; // only there while the tester mode is on
};

const pad = (n: number) => String(n).padStart(2, '0');
export const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k: string, n: number) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 864e5);

export const habitOn = (s: Save, day: string) => {
  let h = s.habits[0];
  for (const x of s.habits) if (x.from <= day) h = x;
  return h;
};
export const costPerDay = (h: Habit) => (h.perDay * h.packPrice) / h.perPack;

/** Smoke-free days that count: from the quit date up to and including today. */
export const freeDays = (s: Save, today: string) =>
  Object.keys(s.days).filter(d => s.days[d] === 'free' && d >= s.quitDate && d <= today).sort();
export const saved = (s: Save, today: string) => freeDays(s, today).reduce((a, d) => a + costPerDay(habitOn(s, d)), 0);
/** What the total shows after each coin on its way from one sum to another: 1 krona (euro, dollar…) a coin, and the exact sum with the last one.
 *  Large sums get at most `most` coins, so each of them stands for more. */
export const coinSteps = (from: number, to: number, cur: string, most = 90): number[] => {
  const whole = cur === 'kr', a = whole ? Math.round(from) : from, n = Math.max(1, Math.ceil((whole ? Math.round(to) : to) - a - 1e-6)), k = Math.min(n, most);
  return Array.from({ length: k }, (_, i) => (i === k - 1 ? to : n > most ? Math.round(a + ((to - a) * (i + 1)) / k) : a + i + 1));
};
export const notSmoked = (s: Save, today: string) => freeDays(s, today).reduce((a, d) => a + habitOn(s, d).perDay, 0);

/** Smoke-free days in a row up to today. Today doesn't count against it before the day is over; an empty day before that ends it. */
export const streak = (s: Save, today: string) => {
  let n = 0;
  for (let d = s.days[today] ? today : addDays(today, -1); d >= s.quitDate && s.days[d]; d = addDays(d, -1)) n++;
  return n;
};
export const bestStreak = (s: Save, today: string) => {
  let n = 0, best = 0;
  for (let d = s.quitDate; d <= today; d = addDays(d, 1)) { n = s.days[d] ? n + 1 : 0; best = Math.max(best, n); }
  return best;
};

export const setDay = (s: Save, day: string, status: Status | null): Save => {
  const days = { ...s.days };
  if (status) days[day] = status; else delete days[day];
  return { ...s, days };
};
/** New habits or prices count from today on; what is already saved keeps its old price. */
export const changeHabit = (s: Save, today: string, change: Partial<Omit<Habit, 'from'>>): Save => {
  const from = today > s.quitDate ? today : s.quitDate;
  const next = { ...habitOn(s, from), ...change, from };
  const habits = [...s.habits.filter(h => h.from < from), next];
  if (from === s.quitDate) return { ...s, habits: [next] };
  return { ...s, habits };
};
/** How many days until the goal is reached if every day is smoke-free. */
export const daysToGoal = (s: Save, today: string) => {
  if (!s.goal) return null;
  const left = s.goal.amount - saved(s, today), day = costPerDay(habitOn(s, today));
  return left <= 0 ? 0 : day > 0 ? Math.ceil(left / day - 1e-9) : null;
};

export type Answers = { quitDate: string; perDay: number; packPrice: number; perPack: number; currency: string; goal: Goal | null };
/** A quit date in the past counts as smoke-free up to yesterday; single days can be fixed in the calendar. */
export const start = (a: Answers, today: string): Save => {
  const days: Record<string, Status> = {};
  for (let d = a.quitDate; d < today; d = addDays(d, 1)) days[d] = 'free';
  return {
    v: 1, quitDate: a.quitDate, habits: [{ from: a.quitDate, perDay: a.perDay, packPrice: a.packPrice, perPack: a.perPack }],
    days, goal: a.goal, currency: a.currency, reminder: { on: false, hour: 20, minute: 0 }, sound: true, haptics: true,
  };
};
/** Opens a stored save, also from older versions. Returns null if it can't be read. */
export const upgrade = (raw: unknown): Save | null => {
  const s = raw as Save | null;
  if (!s || s.v !== 1 || !s.quitDate || !Array.isArray(s.habits) || !s.habits.length) return null;
  const days = Object.fromEntries(Object.entries(s.days ?? {}).filter(([, v]) => v === 'free')) as Save['days']; // before 0.6.0 a day could also be a slip
  return { ...s, days, goal: s.goal ?? null, currency: s.currency ?? 'kr', reminder: s.reminder ?? { on: false, hour: 20, minute: 0 }, sound: s.sound ?? true, haptics: s.haptics ?? true };
};

/** When to remind: each coming day that isn't answered yet. */
export const reminderTimes = (s: Save, today: string, now: Date, days = 30) => {
  const out: Date[] = [];
  for (let i = 0; i < days; i++) {
    const k = addDays(today, i), d = parse(k); d.setHours(s.reminder.hour, s.reminder.minute, 0, 0);
    if (k >= s.quitDate && d > now && !s.days[k]) out.push(d);
  }
  return out;
};

export const CURRENCIES = ['kr', '€', '$', '£', 'zł', 'CHF'];
export const money = (n: number, cur: string) => {
  const cents = cur !== 'kr' && Math.abs(n) < 1000 && Math.abs(n - Math.round(n)) > 0.004;
  const [whole, dec] = Math.abs(n).toFixed(cents ? 2 : 0).split('.');
  const t = whole.replace(/\B(?=(\d{3})+$)/g, '\u00A0') + (dec ? '.' + dec : '');
  return (n < 0 ? '−' : '') + (['€', '$', '£'].includes(cur) ? cur + t : `${t}\u00A0${cur}`);
};
/** Reads what someone types, with comma or point. Returns null if it isn't a number. */
export const readNumber = (t: string) => { const x = t.replace(/[\s\u00A0]/g, '').replace(',', '.'); return /^\d+(\.\d*)?$|^\.\d+$/.test(x) ? Number(x) : null; };
