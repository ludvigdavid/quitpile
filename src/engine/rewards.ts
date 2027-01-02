// Rewards that someone wrote: what it is stays hidden until it opens, with a badge or after a number of days without smoking from the quit date.
import { badges, fullName, type Badge } from './badges.ts';
import { key, midnight, setHabit, start, wholeDays, type Save } from './time.ts';
export type Reward = { id: string; /** The badge it opens with. Then days is 0. */ badge?: string; /** Without a badge: after how many days it opens, or how many lie between when it repeats. */ days: number; text: string; /** Came from the place all phones share, and goes when it is taken away there. */ shared?: true; every?: true; /** Each time it was opened: the day, after how many days, and the quit time those counted from. */ log?: [day: string, at: number, since: number][]; /** It repeats and came late: those up to here are passed over. */ skip?: [at: number, since: number] };
export const LONGEST = 300, MOST_DAYS = 999;
const DAY = 864e5;
/** After how many days it opens next. "I smoked" starts a repeating one over. */
export const nextAt = (s: Save, r: Reward) => { if (!r.every) return r.days; const had = Math.max(0, r.skip?.[1] === s.since ? r.skip[0] : 0, ...(r.log ?? []).filter(l => l[2] === s.since).map(l => l[1])); return (Math.floor(had / r.days) + 1) * r.days; };
export const waiting = (s: Save) => (s.rewards ?? []).filter(r => r.every || !r.log?.length);
let kept: { s: Save; now: number; all: Map<string, Badge> } | undefined;
/** The badge it opens with, if she has that one: vaping and cigarettes have their own. */
export const badgeOf = (s: Save, r: Reward, now: number) => { if (!r.badge) return; if (kept?.s !== s || kept.now !== now) kept = { s, now, all: new Map(badges(s, now).map(b => [b.id, b])) }; return kept.all.get(r.badge); };
/** What it opens with, for a list of several. */
export const nameOf = (s: Save, r: Reward, now: number, at = nextAt(s, r)) => { const b = badgeOf(s, r, now); return b ? fullName(b) : r.badge ? 'Another badge' : `${at}\u00a0${at === 1 ? 'day' : 'days'}`; };
/** What she has got, the latest first. */
export const opened = (s: Save, now: number) => (s.rewards ?? []).flatMap(r => (r.log ?? []).map(([day, at]) => ({ day, at, text: r.text, name: nameOf(s, r, now, at) }))).sort((a, b) => b.day.localeCompare(a.day) || b.at - a.at);
/** Days until it opens. Endless when nobody can know. */
export const daysTo = (s: Save, r: Reward, now: number) => (r.badge ? (badgeOf(s, r, now)?.ahead ?? Infinity) : Math.max(0, nextAt(s, r) - wholeDays(s, now) + (s.since > now ? Math.round((midnight(s.since) - midnight(now)) / DAY) : 0)));
/** How far she has come, 0 to 1. */
export const partOf = (s: Save, r: Reward, now: number) => (r.badge ? (badgeOf(s, r, now)?.part ?? 0) : Math.max(0, Math.min(0.999, 1 - daysTo(s, r, now) / r.days)));
/** Those still to come, the next one first. */
export const inTurn = (s: Save, now: number) => waiting(s).sort((a, b) => { const x = daysTo(s, a, now), y = daysTo(s, b, now); return x === y ? 0 : x - y; });
/** Those that wait for her to open them. */
export const due = (s: Save, now: number) => (s.paused || s.since > now ? [] : inTurn(s, now).filter(r => (r.badge ? !!badgeOf(s, r, now)?.on : nextAt(s, r) <= wholeDays(s, now))));
/** "Reward in 12 days". On the last day it opens as soon as today is marked, unless its badge counts something else. Money and what wasn't smoked are only known about. */
export const countdown = (s: Save, r: Reward, now: number) => {
  const left = daysTo(s, r, now), b = badgeOf(s, r, now), marks = !r.badge || b?.kind === 'time' || b?.kind === 'row', n = Math.max(1, Math.ceil(left - 0.01)), today = s.since <= now && !s.days[key(new Date(now))]; if (left === Infinity) return 'Reward waiting';
  return left <= 0 || (n === 1 && marks && today) ? 'Reward today' : n === 1 ? (marks ? 'Reward tomorrow' : 'Reward within a day') : `Reward in ${marks || b?.kind === 'body' ? '' : 'about '}${n} days`;
};
const clean = (t: string) => t.replace(/\s+/g, ' ').trim().slice(0, LONGEST);
const sum = (b: number[]) => b.reduce((h, x) => Math.imul(h ^ x, 16777619) >>> 0, 2166136261);
const bytes = (t: string) => encodeURIComponent(t).match(/%..|[^%]/g)?.map(x => (x.length > 1 ? parseInt(x.slice(1), 16) : x.charCodeAt(0))) ?? [];
const plainOf = (r: Pick<Reward, 'days' | 'text' | 'every' | 'badge'>) => bytes(`${r.badge ? 'b' + r.badge : (r.every ? 'e' : '') + r.days}|${r.text}`);
/** The same reward twice has the same id, so a message that is pasted again adds nothing. */
export const reward = (days: number, text: string, every = false): Reward | null => { const t = clean(text), d = Math.round(days); if (!t || d < 1 || d > MOST_DAYS) return null; const r = { days: d, text: t, ...(every ? { every: true as const } : {}) }; return { id: sum(plainOf(r)).toString(36), ...r }; };
/** One that opens with a badge. */
export const withBadge = (badge: string, text: string): Reward | null => { const t = clean(text), r = { badge, days: 0, text: t }; return t ? { id: sum(plainOf(r)).toString(36), ...r } : null; };
/** As if it was just written: nothing opened, and a repeating one starts with the next time that lies ahead. */
const fresh = (s: Save, { log: _, skip: __, ...r }: Reward, now: number): Reward => { const have = wholeDays(s, now); return r.every && have >= r.days ? { ...r, skip: [Math.floor(have / r.days) * r.days, s.since] } : r; };
/** The row on the counter comes with it, also when she has an order of her own. */
const withRow = (s: Save): Save => (s.home && s.rewards?.length && !s.home.includes('reward') ? { ...s, home: ['reward', ...s.home] } : s);
/** A badge has one reward: a new one takes the place of one that hasn't opened. */
export const add = (s: Save, r: Reward, now: number): Save => (s.rewards?.some(x => x.id === r.id) ? s : withRow({ ...s, rewards: [...(s.rewards ?? []).filter(x => !r.badge || x.badge !== r.badge || x.log?.length), fresh(s, r, now)] }));
export const remove = (s: Save, id: string): Save => ({ ...s, rewards: s.rewards?.filter(r => r.id !== id) });
export const receive = (s: Save, id: string, now: number): Save => ({ ...s, rewards: s.rewards?.map(r => (r.id === id ? { ...r, log: [...(r.log ?? []), [key(new Date(now)), r.every ? Math.max(r.days, Math.floor(wholeDays(s, now) / r.days) * r.days) : r.days, s.since]] } : r)) });
/** What was written in beta goes into the real save. Those that were there already keep what has been opened, and nothing that was only a test counts. */
export const publish = (real: Save, list: Reward[], now: number): Save => withRow({ ...real, rewards: list.map(r => real.rewards?.find(x => x.id === r.id) ?? fresh(real, r, now)) });
/** What all phones share goes into the real save. What she has opened stays, and so does what was only put on this phone. */
export const sync = (real: Save, list: Reward[], now: number, off = false): Save => {
  const old = real.rewards ?? [], rest = old.filter(x => !list.some(r => r.id === x.id) && (x.log?.length || (!x.shared && !list.some(r => r.badge && r.badge === x.badge)))), rewards = [...list.map(r => { const x = old.find(o => o.id === r.id); return x?.shared ? x : { ...(x ?? fresh(real, r, now)), shared: true as const }; }), ...rest];
  return JSON.stringify(rewards) === JSON.stringify(old) && off === !!real.paused ? real : withRow({ ...real, rewards, paused: off ? true : undefined });
};
/** In how many places two lists differ: a badge with another reward counts once. */
export const differ = (a: Reward[], b: Reward[]) => { const lacks = (x: Reward[], y: Reward[]) => x.filter(r => !y.some(o => o.id === r.id)).map(r => r.badge ?? r.id); return new Set([...lacks(a, b), ...lacks(b, a)]).size; };
/** As they were written, without what happened to them on one phone. */
export const plain = (list: Reward[]): Reward[] => list.map(({ log: _, skip: __, shared: ___, ...r }) => r);
/** Those that belong to this phone alone. */
export const own = (list: Reward[] = []) => list.filter(r => !r.shared);
/** What beta starts with for the tester's own: what was written there last time, and all that is real. */
export const drafts = (real: Save, list: Reward[], now: number): Reward[] => { const mine = own(real.rewards); return [...publish({ ...real, rewards: mine }, list, now).rewards!, ...mine.filter(r => !list.some(x => x.id === r.id))]; };
/** Stands in for her save while her rewards are written on another phone: the badges she can get, all still ahead, since her days are known only to her own phone. She smoked; the numbers only make the money and cigarette badges show. */
export const stand = (s: Save, now: number): Save => ({ ...setHabit(start(now), { perDay: 10, packPrice: 70, perPack: 20 }, 0), currency: s.currency, beta: true, rewards: s.hers ?? [] });

// A reward travels to the other phones as letters, which hide it from a glance; it is no real secret.
const LETTERS = 'abcdefghijklmnopqrstuvwxyz234567';
const scramble = (b: number[], seed: number) => { let x = seed * 2654435761 >>> 0 || 1; return b.map(v => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return v ^ (x & 255); }); };
export const toCode = (r: Reward) => {
  const plain = plainOf(r), h = sum(plain), check = [h & 255, (h >>> 8) & 255], all = [...check, ...scramble(plain, check[0] * 256 + check[1] + 1)];
  let out = '', bits = 0, n = 0; for (const b of all) { bits = (bits << 8) | b; n += 8; while (n >= 5) { out += LETTERS[(bits >>> (n - 5)) & 31]; n -= 5; } bits &= 31; } if (n) out += LETTERS[(bits << (5 - n)) & 31];
  return `qp1${out}.`;
};
/** All rewards in a text. */
export const fromMessage = (t: string): Reward[] => [...t.matchAll(/qp1([a-z2-7]+)\./g)].flatMap(([, code]) => {
  const all: number[] = []; let bits = 0, n = 0; for (const c of code) { bits = (bits << 5) | LETTERS.indexOf(c); n += 5; if (n >= 8) { all.push((bits >>> (n - 8)) & 255); n -= 8; } bits &= 255; }
  const plain = scramble(all.slice(2), all[0] * 256 + all[1] + 1), h = sum(plain); if (all.length < 5 || (h & 255) !== all[0] || ((h >>> 8) & 255) !== all[1]) return [];
  try { const [, badge, every, days, text] = decodeURIComponent(plain.map(b => '%' + b.toString(16).padStart(2, '0')).join('')).match(/^(?:b([a-z0-9-]+)|(e?)(\d{1,3}))\|(.+)$/)!, r = badge ? withBadge(badge, text) : reward(Number(days), text, !!every); return r ? [r] : []; } catch { return []; }
});
