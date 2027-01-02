import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { drafts, fromMessage, sync, toCode, type Reward } from './engine/rewards';
import { raise } from './engine/home';
import { upgrade, type Save } from './engine/time';
import { fetchCodes, putCodes } from './online';

const KEY = 'quitpile', BETA = 'quitpile-beta', DRAFTS = 'quitpile-rewards', PASS = 'quitpile-password', PINNED = 'quitpile-pin', OLD = 'quitpile-piggy'; // OLD: a piggy bank save as it was, in case that version is wanted again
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
/** The copy that beta works on, if beta is on. */
const trial = async () => { try { const s = upgrade(JSON.parse((await AsyncStorage.getItem(BETA)) ?? 'null')); return s && { ...raise(s), beta: true as const }; } catch { return null; } };
export type There = { known: boolean; chosen: boolean; off: boolean; list: Reward[] };
/** Changes what all phones have, and this one too. */
const give = async (typed: string, pick: (there: Reward[]) => Reward[], hide?: boolean) => {
  const now = await fetchCodes(), off = hide ?? now.off, list = pick(fromMessage(now.codes)), pass = typed || (await AsyncStorage.getItem(PASS)) || '', answer = await putCodes(pass, list.map(toCode).join(' '), off);
  if (answer === 'wrong') await AsyncStorage.removeItem(PASS); if (answer !== 'ok') return answer;
  await AsyncStorage.multiSet([[PASS, pass], [PINNED, '1']]); const s = await real(); if (s) await AsyncStorage.setItem(KEY, JSON.stringify(sync(s, list.map(({ log: _, skip: __, ...r }) => r), Date.now(), off))); return answer;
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
    const pull = () => { fetchCodes().then(({ codes, off }) => { const s = latest.current; if (gone || !s || s.beta) return; const n = sync(s, fromMessage(codes), Date.now(), off); if (n !== s) { latest.current = n; put(n); } }).catch(() => {}); };
    pull(); const id = setInterval(pull, 3e5), sub = AppState.addEventListener('change', a => { if (a === 'active') pull(); }); return () => { gone = true; clearInterval(id); sub.remove(); };
  }, [mine]);
  const beta = useRef({
    /** A copy to work on, with the rewards that were written there last time. */
    enter: async (s: Save) => { let list: Reward[] = []; try { list = JSON.parse((await AsyncStorage.getItem(DRAFTS)) ?? '[]'); } catch { /* none then */ } put({ ...s, beta: true, rewards: drafts(s, list, Date.now()) }); },
    /** Throws the copy away and goes back to the real save. Only the rewards are kept for the next time. */
    leave: async (s: Save) => { await AsyncStorage.setItem(DRAFTS, JSON.stringify(s.rewards ?? [])); await AsyncStorage.removeItem(BETA); set(await real()); },
    /** Whether the PIN has been given on this phone, now or before this was remembered. */
    known: async () => !!((await AsyncStorage.getItem(PINNED)) ?? (await AsyncStorage.getItem(PASS))),
    unlock: () => AsyncStorage.setItem(PINNED, '1'),
    /** What every phone has, and whether this one may change it. */
    look: async (): Promise<There> => { const [pass, x] = await Promise.all([AsyncStorage.getItem(PASS), fetchCodes()]); return { known: !!pass, chosen: x.set, off: x.off, list: fromMessage(x.codes) }; },
    /** Gives all phones these rewards. */
    share: async (list: Reward[], typed: string) => give(typed, () => list),
    /** Shows or hides them on all phones, and leaves the rest as it is there. */
    power: async (on: boolean, typed: string) => give(typed, there => there, !on),
  }).current;
  return [save, put, beta] as const;
};
export type BetaDoors = ReturnType<typeof useSave>[2];
