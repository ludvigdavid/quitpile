import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import type { Hard } from '../engine/badges';

const FILES = [require('../../assets/pop.wav'), require('../../assets/ta-da.mp3'), require('../../assets/fanfare.mp3'), require('../../assets/victory.mp3'), require('../../assets/big-one.mp3')];
let off = false, last = 0, trumpet = false, players: AudioPlayer[] | undefined, now: AudioPlayer | undefined;
/** Silent mode wins, and music goes on playing. */
const ready = () => { if (!players) { setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {}); players = FILES.map(f => createAudioPlayer(f)); } return players; };
/** Her choice in Settings. */
export const hush = (quiet: boolean) => { off = quiet; if (!quiet) try { ready(); } catch { /* no sound then */ } };
/** The pop and sparkle that comes with confetti, with a trumpet over it for what is harder to reach. */
export const pop = (hard: Hard = 0) => { const t = Date.now(); if (off || t - last < 90) return; last = t; trumpet = hard > 0; try { const p = ready()[hard]; if (now !== p) now?.pause(); now = p; p.seekTo(0).then(() => { if (now === p) p.play(); }, () => {}); } catch { /* the confetti is enough */ } };
/** How long, in ms, the next trumpet should wait for the one that plays. */
export const ringing = () => (off || !trumpet ? 0 : Math.max(0, last + 1400 - Date.now()));
