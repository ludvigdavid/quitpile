import type { Hard } from '../engine/badges';

const LATE = 250; // ms
const FILES: string[] = [require('../../assets/pop.wav'), require('../../assets/ta-da.mp3'), require('../../assets/fanfare.mp3'), require('../../assets/victory.mp3'), require('../../assets/big-one.mp3')];
const files: (Promise<ArrayBuffer> | undefined)[] = [], ready: (AudioBuffer | undefined)[] = [], busy: boolean[] = [];
let off = false, last = 0, trumpet = false, audio: AudioContext | undefined, now: { from: AudioBufferSourceNode; gain: GainNode } | undefined;
/** Sound may only start from a touch. So the first touch gets everything ready, before the press that throws confetti is over, and a later one wakes it when the phone has put it to sleep. */
const wake = () => {
  if (off || !files.length) return;
  if (!audio) try {
    // ambient: silent mode wins, and music goes on playing
    const s = (navigator as { audioSession?: { type: string } }).audioSession; if (s) s.type = 'ambient';
    audio = new AudioContext({ latencyHint: 'interactive' });
  } catch { return; }
  const a = audio; files.forEach((f, i) => { if (f && !ready[i] && !busy[i]) { busy[i] = true; f.then(b => a.decodeAudioData(b)).then(b => { ready[i] = b; }).catch(() => {}).finally(() => { busy[i] = false; }); } });
  if (audio.state !== 'running') audio.resume().catch(() => {});
};
for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
/** A trumpet that isn't there yet leaves it to the pop. */
const play = (hard: Hard) => {
  const sound = ready[hard] ?? ready[0]; if (!audio || !sound) return; const t = audio.currentTime;
  if (now) { now.gain.gain.setTargetAtTime(0, t, 0.015); now.from.stop(t + 0.1); } // quick presses don't pile up
  const from = audio.createBufferSource(), gain = audio.createGain(); from.buffer = sound; from.connect(gain).connect(audio.destination); from.start(); now = { from, gain };
  from.onended = () => { if (now?.from === from) now = undefined; };
};
/** Her choice in Settings. The sound is fetched when the app is there, so it never holds up the start. */
export const hush = (quiet: boolean) => { off = quiet; if (!quiet) FILES.forEach((f, i) => { files[i] ??= fetch(f).then(r => { if (!r.ok) throw new Error('no sound'); return r.arrayBuffer(); }).catch(e => { files[i] = undefined; throw e; }); files[i]?.catch(() => {}); }); };
/** The pop and sparkle that comes with confetti, with a trumpet over it for what is harder to reach. Better none than a late one. */
export const pop = (hard: Hard = 0) => {
  const t = performance.now(); if (off || t - last < 90) return; last = t; trumpet = hard > 0; wake(); if (!audio) return;
  if (ready[hard] && audio.state === 'running') { play(hard); return; }
  const wait = setInterval(() => { const late = performance.now() - t > LATE; if (late || (ready[hard] && audio?.state === 'running')) { clearInterval(wait); if (last === t && audio?.state === 'running' && (!late || hard)) play(hard); } }, 10);
};
/** How long, in ms, the next trumpet should wait for the one that plays. */
export const ringing = () => (off || !trumpet ? 0 : Math.max(0, last + 1400 - performance.now()));
