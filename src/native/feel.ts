// Sounds and vibrations. Everything here may be missing (web, silent switch), so nothing may throw.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { Kind } from '../engine/pile';

type On = { sound: boolean; haptics: boolean };
const FILES = {
  clink0: require('../../assets/sound/clink0.wav'), clink1: require('../../assets/sound/clink1.wav'), clink2: require('../../assets/sound/clink2.wav'), clink3: require('../../assets/sound/clink3.wav'),
  thud: require('../../assets/sound/thud.wav'), chime: require('../../assets/sound/chime.wav'), pop: require('../../assets/sound/pop.wav'),
};
const players: Partial<Record<keyof typeof FILES, AudioPlayer>> = {};
let ready = false, lastSound = 0, lastTap = 0, n = 0;
const play = (name: keyof typeof FILES, volume: number) => {
  if (Platform.OS === 'web' && !ready) return; // browsers allow sound only after a tap
  try {
    const p = (players[name] ??= createAudioPlayer(FILES[name]));
    p.volume = volume; Promise.resolve(p.seekTo(0)).catch(() => {}); p.play();
  } catch { /* no sound */ }
};
const buzz = (f: () => Promise<void>) => { if (Platform.OS !== 'web') f().catch(() => {}); };

export const feel = {
  /** Call once. Mixes with other audio, and the silent switch silences the app. */
  init() {
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
    if (Platform.OS === 'web') document.addEventListener('pointerup', () => { ready = true; }, { once: true });
  },
  hit(kind: Kind, force: number, on: On) {
    const t = Date.now();
    if (on.sound && t - lastSound > 55) { lastSound = t; play(kind === 'coin' ? (`clink${n++ % 4}` as 'clink0') : 'thud', 0.12 + force * 0.4); }
    if (on.haptics && t - lastTap > 70) { lastTap = t; buzz(() => Haptics.impactAsync(kind === 'coin' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium)); }
  },
  swap(on: On) { if (on.sound) play('chime', 0.35); if (on.haptics) buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)); },
  check(on: On) { if (on.sound) play('pop', 0.7); if (on.haptics) buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); },
  tap(on: On) { if (on.haptics) buzz(() => Haptics.selectionAsync()); },
};
