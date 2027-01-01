import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { upgrade, type Save } from './engine/time';

const KEY = 'quitpile', OLD = 'quitpile-piggy'; // OLD: a piggy bank save as it was, in case that version is wanted again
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
export const useSave = () => {
  const [save, set] = useState<Save | null | undefined>(undefined); // undefined while loading
  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem(KEY), raw = t ? JSON.parse(t) : null, s = upgrade(raw);
      if (raw?.v === 1) { await AsyncStorage.setItem(OLD, t!); if (s) await AsyncStorage.setItem(KEY, JSON.stringify(s)); }
      set(s);
    })().catch(() => set(null));
  }, []);
  const put = useCallback((s: Save | null) => { set(s); (s ? AsyncStorage.setItem(KEY, JSON.stringify(s)) : AsyncStorage.removeItem(KEY)).catch(() => {}); }, []);
  return [save, put] as const;
};
