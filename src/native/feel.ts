// Sounds and vibrations. Everything here may be missing (web, silent switch), so nothing may throw.
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { Kind } from '../engine/pile';
import { initSound, play } from './sound';

type On = { sound: boolean; haptics: boolean };
let lastSound = 0, lastTap = 0, n = 0;
const buzz = (f: () => Promise<void>) => { if (Platform.OS !== 'web') f().catch(() => {}); };

export const feel = {
  /** Call once. Mixes with other audio, and the silent switch silences the app. */
  init: initSound,
  hit(kind: Kind, force: number, on: On) {
    const t = Date.now();
    if (on.sound && t - lastSound > 80) { lastSound = t; play(kind === 'coin' ? (`clink${n++ % 4}` as 'clink0') : 'thud', 0.12 + force * 0.4); }
    if (on.haptics && t - lastTap > 70) { lastTap = t; buzz(() => Haptics.impactAsync(kind === 'coin' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium)); }
  },
  swap(on: On) { if (on.sound) play('chime', 0.35); if (on.haptics) buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)); },
  check(on: On) { if (on.sound) play('pop', 0.7); if (on.haptics) buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); },
  tap(on: On) { if (on.haptics) buzz(() => Haptics.selectionAsync()); },
};
