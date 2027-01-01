import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { FILES, type Sound } from './sounds';

const players: Partial<Record<Sound, AudioPlayer>> = {};
/** Mixes with other audio, and the silent switch silences the app. Players are made at once, so none has to load mid-animation. */
export const initSound = () => {
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  try { for (const n of Object.keys(FILES) as Sound[]) players[n] = createAudioPlayer(FILES[n]); } catch { /* no sound */ }
};
export const play = (name: Sound, volume: number) => {
  try { const p = players[name]; if (!p) return; p.volume = volume; Promise.resolve(p.seekTo(0)).catch(() => {}); p.play(); } catch { /* no sound */ }
};
