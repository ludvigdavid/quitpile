import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { drafts, fromMessage, own, plain, publish, sync, toCode, type Reward } from './engine/rewards';
import { raise } from './engine/home';
import { upgrade, type Save } from './engine/time';
import { fetchCodes, putCodes } from './online';

const KEY = 'quitpile', BETA = 'quitpile-beta', DRAFTS = 'quitpile-rewards', /* before 0.26, all hers */ PASS = 'quitpile-password', PINNED = 'quitpile-pin', KEPT = 'quitpile-kept', WHOSE = 'quitpile-whose', OLD = 'quitpile-piggy'; // OLD: a piggy bank save as it was, in case that version is wanted again
/** The time now, every second or every whole minute, while the app is open. */
export const useNow = (every: 1000 | 60000) => {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const tick = () => { clearTimeout(id); const t = Date.now(); set(t); id = setTimeout(tick, every - (t % every) + 5); };
    tick(); const sub = AppState.addEventListener('change', s => { if (s === 'active') tick(); });
    return () => { clearTimeout(id); sub.remove(); };
  }, [every]);
  return now;
};
/** The real save. */
const real = async () => {
  const t = await AsyncStorage.getItem(KEY), raw = t ? JSON.parse(t) : null, s = upgrade(raw);
  if (raw?.v === 1) { await AsyncStorage.setItem(OLD, t!); if (s) await AsyncStorage.setItem(KEY, JSON.stringify(s)); }
  return s && raise(s);
};
/** What beta keeps while it is off: both lists and the names. */
type Kept = Pick<Save, 'hers' | 'who' | 'names' | 'locked'> & { mine: Reward[] };
const kept = async (): Promise<Kept> => { try { const t = await AsyncStorage.getItem(KEPT); if (t) return JSON.parse(t); const old = await AsyncStorage.getItem(DRAFTS); return { mine: [], hers: old ? plain(JSON.parse(old)) : undefined }; } catch { return { mine: [] }; } };
/** The copy that beta works on, if beta is on. One from before there were two lists has only hers. */
const trial = async () => { try { const s = upgrade(JSON.parse((await AsyncStorage.getItem(BETA)) ?? 'null')); if (!s) return null; const t = { ...raise(s), beta: true as const }; return s.names ? t : { ...t, names: { me: '', her: '' }, hers: plain(s.rewards ?? []), rewards: [] }; } catch { return null; } };
/** Whose rewards this phone shows: hers, unless it was chosen otherwise. The tester's phone from before that could be chosen has the password and a vaper. */
const whose = async (s: Save | null) => ((await AsyncStorage.getItem(WHOSE)) ?? (s?.quit === 'vape' && (await AsyncStorage.getItem(PASS)) ? 'mine' : 'hers')) as 'mine' | 'hers';
export type There = { known: boolean; chosen: boolean; off: boolean; /** What her phone gets. */ list: Reward[]; /** What this phone has of its own. */ mine: Reward[]; whose: 'mine' | 'hers' };
/** Changes what her phone gets, and this one too when it shows hers. */
const give = async (typed: string, pick: (there: Reward[]) => Reward[], hide?: boolean) => {
  const now = await fetchCodes(), off = hide ?? now.off, list = pick(fromMessage(now.codes)), pass = typed || (await AsyncStorage.getItem(PASS)) || '', answer = await putCodes(pass, list.map(toCode).join(' '), off);
  if (answer === 'wrong') await AsyncStorage.removeItem(PASS); if (answer !== 'ok') return answer;
  const s = await real(), who = await whose(s); await AsyncStorage.multiSet([[PASS, pass], [PINNED, '1'], [WHOSE, who]]); if (s) await AsyncStorage.setItem(KEY, JSON.stringify(sync(s, who === 'mine' ? [] : plain(list), Date.now(), off))); return answer;
};
export const useSave = () => {
  const [save, set] = useState<Save | null | undefined>(undefined), latest = useRef(save); latest.current = save; // undefined while loading
  useEffect(() => {
    (async () => set((await trial()) ?? (await real())))().catch(() => set(null));
  }, []);
  const put = useCallback((s: Save | null) => { set(s); (s ? AsyncStorage.setItem(s.beta ? BETA : KEY, JSON.stringify(s)) : AsyncStorage.removeItem(KEY)).catch(() => {}); }, []);
  // The rewards that all phones share: when the app starts or comes back, and now and then while it is open. Without a connection nothing changes.
  const mine = !!save && !save.beta;
  useEffect(() => {
    if (!mine) return; let gone = false;
    const pull = () => { Promise.all([fetchCodes(), whose(latest.current ?? null)]).then(([{ codes, off }, who]) => { const s = latest.current; if (gone || !s || s.beta) return; const n = sync(s, who === 'mine' ? [] : fromMessage(codes), Date.now(), off); if (n !== s) { latest.current = n; put(n); } }).catch(() => {}); };
    pull(); const id = setInterval(pull, 3e5), sub = AppState.addEventListener('change', a => { if (a === 'active') pull(); }); return () => { gone = true; clearInterval(id); sub.remove(); };
  }, [mine]);
  const beta = useRef({
    /** A copy to work on, with the rewards that were written there last time. */
    enter: async (s: Save) => { const { mine, ...k } = await kept(); put({ ...s, ...k, names: k.names ?? { me: '', her: '' }, beta: true, rewards: drafts(s, mine, Date.now()) }); },
    /** Throws the copy away and goes back to the real save. Only the rewards and the names are kept for the next time. */
    leave: async (s: Save) => { await AsyncStorage.setItem(KEPT, JSON.stringify({ mine: s.rewards ?? [], hers: s.hers, who: s.who, names: s.names, locked: s.locked } satisfies Kept)); await AsyncStorage.removeItem(BETA); set(await real()); },
    /** Whether the PIN has been given on this phone, now or before this was remembered. */
    known: async () => !!((await AsyncStorage.getItem(PINNED)) ?? (await AsyncStorage.getItem(PASS))),
    unlock: () => AsyncStorage.setItem(PINNED, '1'),
    /** What is in use, and whether this phone may change hers. */
    look: async (): Promise<There> => { const s = await real(), [pass, who, x] = await Promise.all([AsyncStorage.getItem(PASS), whose(s), fetchCodes()]); return { known: !!pass, chosen: x.set, off: x.off, list: fromMessage(x.codes), mine: own(s?.rewards), whose: who }; },
    /** Gives her phone these rewards. */
    share: async (list: Reward[], typed: string) => give(typed, () => list),
    /** Puts the tester's own into the real save on this phone, which shows those from then on. */
    use: async (list: Reward[]) => { const s = await real(); if (!s) throw new Error('nothing saved'); await AsyncStorage.multiSet([[WHOSE, 'mine'], [KEY, JSON.stringify(publish({ ...s, rewards: own(s.rewards) }, list, Date.now()))]]); return 'ok' as const; },
    /** Which of the two lists this phone shows outside beta. */
    show: async (who: 'mine' | 'hers') => { await AsyncStorage.setItem(WHOSE, who); },
    /** Shows or hides them on all phones, and leaves the rest as it is there. */
    power: async (on: boolean, typed: string) => give(typed, there => there, !on),
  }).current;
  return [save, put, beta] as const;
};
export type BetaDoors = ReturnType<typeof useSave>[2];
