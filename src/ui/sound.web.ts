const LATE = 250; // ms
let off = false, last = 0, file: Promise<ArrayBuffer> | undefined, audio: AudioContext | undefined, ready: AudioBuffer | undefined, now: { from: AudioBufferSourceNode; gain: GainNode } | undefined;
/** Sound may only start from a touch. So the first touch gets everything ready, before the press that throws confetti is over, and a later one wakes it when the phone has put it to sleep. */
const wake = () => {
  if (off || !file) return;
  if (!audio) try {
    // ambient: silent mode wins, and music goes on playing
    const s = (navigator as { audioSession?: { type: string } }).audioSession; if (s) s.type = 'ambient';
    audio = new AudioContext({ latencyHint: 'interactive' }); const a = audio; file.then(f => a.decodeAudioData(f)).then(b => { ready = b; }).catch(() => {});
  } catch { return; }
  if (audio.state !== 'running') audio.resume().catch(() => {});
};
for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
const play = () => {
  if (!audio || !ready) return; const t = audio.currentTime;
  if (now) { now.gain.gain.setTargetAtTime(0, t, 0.015); now.from.stop(t + 0.1); } // quick presses don't pile up
  const from = audio.createBufferSource(), gain = audio.createGain(); from.buffer = ready; from.connect(gain).connect(audio.destination); from.start(); now = { from, gain };
  from.onended = () => { if (now?.from === from) now = undefined; };
};
/** Her choice in Settings. The sound is fetched when the app is there, so it never holds up the start. */
export const hush = (quiet: boolean) => { off = quiet; if (!quiet) file ??= fetch(require('../../assets/pop.wav')).then(r => { if (!r.ok) throw new Error('no sound'); return r.arrayBuffer(); }).catch(e => { file = undefined; throw e; }); file?.catch(() => {}); };
/** The pop and sparkle that comes with confetti. Better none than a late one. */
export const pop = () => {
  const t = performance.now(); if (off || t - last < 90) return; last = t; wake(); if (!audio) return;
  if (ready && audio.state === 'running') { play(); return; }
  const wait = setInterval(() => { const late = performance.now() - t > LATE; if (late || (ready && audio?.state === 'running')) { clearInterval(wait); if (!late && last === t) play(); } }, 10);
};
