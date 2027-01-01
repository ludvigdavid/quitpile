// Sounds and vibrations. Everything here may be missing (web, silent switch), so nothing may throw.
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { initSound, play } from './sound';

type On = { sound: boolean; haptics: boolean };
let lastSound = 0, lastTap = 0, n = 0;
const buzz = (f: () => Promise<void>) => { if (Platform.OS !== 'web') f().catch(() => {}); };

export const feel = {
  /** Call once. Mixes with other audio, and the silent switch silences the app. */
  init: initSound,
  /** A coin goes into the piggy bank. */
  coin(last: boolean, on: On) {
    const t = Date.now();
    if (on.sound && (last || t - lastSound > 52)) { lastSound = t; n = (n + 1 + Math.floor(Math.random() * 3)) % 4; play(last ? 'last' : (`clink${n}` as 'clink0'), last ? 0.6 : 0.3); } // never the same twice in a row
    if (on.haptics && (last || t - lastTap > 70)) { lastTap = t; buzz(() => Haptics.impactAsync(last ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light)); }
  },
  /** The piggy bank is shaken. */
  rattle(on: On) { [0, 70, 125, 205, 300].forEach((ms, i) => setTimeout(() => { if (on.sound) play(`clink${(i * 3) % 4}` as 'clink0', 0.2 - i * 0.03); if (on.haptics) buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)); }, ms)); },
  /** While the check-in button is held: soft ticks that climb. part: 0 to 1. */
  charge(part: number, on: On) { if (on.sound) play(`clink${Math.min(3, Math.floor(part * 4))}` as 'clink0', 0.06 + part * 0.12); if (on.haptics) buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)); },
  check(on: On) { if (on.sound) play('pop', 0.7); if (on.haptics) buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); },
  tap(on: On) { if (on.haptics) buzz(() => Haptics.selectionAsync()); },
};
