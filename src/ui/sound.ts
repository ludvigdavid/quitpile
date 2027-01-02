import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

let off = false, last = 0, player: AudioPlayer | undefined;
/** Silent mode wins, and music goes on playing. */
const ready = () => { if (!player) { setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {}); player = createAudioPlayer(require('../../assets/pop.wav')); } return player; };
/** Her choice in Settings. */
export const hush = (quiet: boolean) => { off = quiet; if (!quiet) try { ready(); } catch { /* no sound then */ } };
/** The pop and sparkle that comes with confetti. */
export const pop = () => { const t = Date.now(); if (off || t - last < 90) return; last = t; try { const p = ready(); p.seekTo(0).then(() => p.play(), () => {}); } catch { /* the confetti is enough */ } };
