import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { FILES, type Sound, type Tone } from './sounds';

const players: Partial<Record<Sound, AudioPlayer>> = {};
/** Mixes with other audio, and the silent switch silences the app. Players are made at once, so none has to load mid-animation. */
export const initSound = () => {
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  try { for (const n of Object.keys(FILES) as Sound[]) players[n] = createAudioPlayer(FILES[n]); } catch { /* no sound */ }
};
export const play = (name: Sound, { volume, rate = 1 }: Tone) => {
  try { const p = players[name]; if (!p) return; p.volume = volume; p.shouldCorrectPitch = false; p.setPlaybackRate(rate); Promise.resolve(p.seekTo(0)).catch(() => {}); p.play(); } catch { /* no sound */ }
};
