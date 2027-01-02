// Rewards that someone wrote: what it is stays hidden until the days are there. They count the days without smoking from the quit date, as the cells do.
import { key, midnight, wholeDays, type Save } from './time.ts';
export type Reward = { id: string; /** After how many days it opens. */ days: number; text: string; /** The day it was opened. */ got?: string };
export const LONGEST = 120, MOST_DAYS = 999;
const DAY = 864e5;
/** Those still closed, the next one first. */
export const waiting = (s: Save) => (s.rewards ?? []).filter(r => !r.got).sort((a, b) => a.days - b.days);
export const opened = (s: Save) => (s.rewards ?? []).filter(r => r.got).sort((a, b) => b.days - a.days);
export const due = (s: Save, now: number) => (s.since > now ? [] : waiting(s).filter(r => r.days <= wholeDays(s, now)));
export const daysTo = (s: Save, r: Reward, now: number) => Math.max(0, r.days - wholeDays(s, now) + (s.since > now ? Math.round((midnight(s.since) - midnight(now)) / DAY) : 0));
/** "Reward in 12 days". On the last day it opens as soon as today is marked. */
export const countdown = (s: Save, r: Reward, now: number) => { const n = daysTo(s, r, now), today = s.since <= now && !s.days[key(new Date(now))]; return n < 1 || (n === 1 && today) ? 'Reward today' : n === 1 ? 'Reward tomorrow' : `Reward in ${n} days`; };
const clean = (t: string) => t.replace(/\s+/g, ' ').trim().slice(0, LONGEST);
const sum = (b: number[]) => b.reduce((h, x) => Math.imul(h ^ x, 16777619) >>> 0, 2166136261);
const bytes = (t: string) => encodeURIComponent(t).match(/%..|[^%]/g)?.map(x => (x.length > 1 ? parseInt(x.slice(1), 16) : x.charCodeAt(0))) ?? [];
/** The same reward twice has the same id, so a message that is pasted again adds nothing. */
export const reward = (days: number, text: string): Reward | null => { const t = clean(text); return t && days >= 1 && days <= MOST_DAYS ? { id: sum(bytes(`${days}|${t}`)).toString(36), days: Math.round(days), text: t } : null; };
/** The row on the counter comes with it, also when she has an order of her own. */
export const add = (s: Save, r: Reward): Save => (s.rewards?.some(x => x.id === r.id) ? s : { ...s, rewards: [...(s.rewards ?? []), r], ...(s.home && !s.home.includes('reward') ? { home: ['reward', ...s.home] } : {}) });
export const remove = (s: Save, id: string): Save => ({ ...s, rewards: s.rewards?.filter(r => r.id !== id) });
export const receive = (s: Save, id: string, now: number): Save => ({ ...s, rewards: s.rewards?.map(r => (r.id === id ? { ...r, got: key(new Date(now)) } : r)) });

// A reward travels to another phone in a message. The letters hide it from a glance; it is no real secret.
const LETTERS = 'abcdefghijklmnopqrstuvwxyz234567';
const scramble = (b: number[], seed: number) => { let x = seed * 2654435761 >>> 0 || 1; return b.map(v => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return v ^ (x & 255); }); };
export const toCode = (r: Reward) => {
  const plain = bytes(`${r.days}|${r.text}`), h = sum(plain), check = [h & 255, (h >>> 8) & 255], all = [...check, ...scramble(plain, check[0] * 256 + check[1] + 1)];
  let out = '', bits = 0, n = 0; for (const b of all) { bits = (bits << 8) | b; n += 8; while (n >= 5) { out += LETTERS[(bits >>> (n - 5)) & 31]; n -= 5; } bits &= 31; } if (n) out += LETTERS[(bits << (5 - n)) & 31];
  return `qp1${out}.`;
};
/** All rewards in a pasted message. */
export const fromMessage = (t: string): Reward[] => [...t.matchAll(/qp1([a-z2-7]+)\./g)].flatMap(([, code]) => {
  const all: number[] = []; let bits = 0, n = 0; for (const c of code) { bits = (bits << 5) | LETTERS.indexOf(c); n += 5; if (n >= 8) { all.push((bits >>> (n - 8)) & 255); n -= 8; } bits &= 255; }
  const plain = scramble(all.slice(2), all[0] * 256 + all[1] + 1), h = sum(plain); if (all.length < 5 || (h & 255) !== all[0] || ((h >>> 8) & 255) !== all[1]) return [];
  try { const [, days, text] = decodeURIComponent(plain.map(b => '%' + b.toString(16).padStart(2, '0')).join('')).match(/^(\d{1,3})\|(.+)$/)!, r = reward(Number(days), text); return r ? [r] : []; } catch { return []; }
});
export const message = (r: Reward) => `A surprise for you in Quitpile 🎁\nCopy this whole message. Then open Quitpile, Settings, Rewards, and paste it there.\n\n${toCode(r)}`;
