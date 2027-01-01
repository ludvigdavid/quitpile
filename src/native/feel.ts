// Sounds and vibrations. Everything here may be missing (web, silent switch), so nothing may throw.
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { Hit } from '../pile/sim';
import { initSound, play } from './sound';

type On = { sound: boolean; haptics: boolean };
const CLINKS = 6;
let lastSound = 0, lastTap = 0, n = 0;
const buzz = (f: () => Promise<void>) => { if (Platform.OS !== 'web') f().catch(() => {}); };

export const feel = {
  /** Call once. Mixes with other audio, and the silent switch silences the app. */
  init: initSound,
  /** One coin against another. Harder hits are louder, brighter and a little higher, and the tone climbs while the rain goes on. */
  hit({ force, x, part }: Hit, on: On) {
    const t = Date.now(), gap = t - lastSound;
    if (on.sound && (gap > 75 || (gap > 32 && force > 0.3))) {
      lastSound = t; n = (n + 1 + Math.floor(Math.random() * (CLINKS - 1))) % CLINKS; // never the same twice in a row
      play(`clink${n}` as 'clink0', { volume: 0.05 + force ** 1.4 * 0.5, rate: 0.9 + force * 0.12 + part * 0.14 + Math.random() * 0.08, bright: force, pan: x * 0.6 });
    }
    if (on.haptics && t - lastTap > 60) { lastTap = t; buzz(() => Haptics.impactAsync(force > 0.6 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light)); }
  },
  /** The last coin of a rain. */
  last(on: On) { lastSound = Date.now() + 60; if (on.sound) play('ring', { volume: 0.6 }); if (on.haptics) buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)); },
  /** While the check-in button is held: ticks that climb. part: 0 to 1. */
  charge(part: number, on: On) { if (on.sound) play('clink4', { volume: 0.07 + part * 0.16, rate: 0.6 + part * 0.75, bright: 0.2 + part * 0.5 }); if (on.haptics) buzz(() => Haptics.impactAsync(part > 0.6 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light)); },
  check(on: On) { if (on.sound) play('pop', { volume: 0.7 }); if (on.haptics) buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); },
  tap(on: On) { if (on.haptics) buzz(() => Haptics.selectionAsync()); },
};
