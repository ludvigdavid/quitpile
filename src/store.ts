import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { key, upgrade, type Save } from './engine/savings';
import { planReminders } from './native/reminders';

const KEY = 'quitpile';
/** Today's date, also after midnight or when the app comes back from the background. */
export const useToday = () => {
  const [today, set] = useState(() => key(new Date()));
  useEffect(() => {
    const look = () => set(key(new Date()));
    const id = setInterval(look, 30000), sub = AppState.addEventListener('change', look);
    return () => { clearInterval(id); sub.remove(); };
  }, []);
  return today;
};
export const useSave = (today: string) => {
  const [save, set] = useState<Save | null | undefined>(undefined); // undefined while loading
  const loaded = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then(t => set(t ? upgrade(JSON.parse(t)) : null)).catch(() => set(null));
  }, []);
  useEffect(() => {
    if (save === undefined) return;
    if (loaded.current) (save ? AsyncStorage.setItem(KEY, JSON.stringify(save)) : AsyncStorage.removeItem(KEY)).catch(() => {});
    loaded.current = true;
    planReminders(save, today);
  }, [save, today]);
  const update = useCallback((f: (s: Save) => Save) => set(s => (s ? f(s) : s)), []);
  return { save, set, update };
};
