// Web Audio with the sounds decoded in advance. Audio elements stall Safari for many milliseconds at every play.
import { FILES, type Sound, type Tone } from './sounds';

let ctx: AudioContext | null = null;
const buffers: Partial<Record<Sound, AudioBuffer>> = {};
/** Browsers allow sound only after a tap. */
export const initSound = () => {
  const begin = () => {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; } // Safari pauses it when the app has been in the background
    try {
      ctx = new AudioContext(); ctx.resume().catch(() => {});
      for (const n of Object.keys(FILES) as Sound[]) {
        const f = FILES[n] as string | { uri: string };
        fetch(typeof f === 'string' ? f : f.uri).then(r => r.arrayBuffer()).then(b => ctx!.decodeAudioData(b)).then(b => { buffers[n] = b; }).catch(() => {});
      }
    } catch { /* no sound */ }
  };
  for (const e of ['pointerdown', 'pointerup']) document.addEventListener(e, begin); // an iPhone counts only the lifted finger
};
let voices = 0;
export const play = (name: Sound, { volume, rate = 1, bright = 1, pan = 0 }: Tone) => {
  const b = buffers[name];
  if (!ctx || !b || ctx.state !== 'running' || voices > 11) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner();
  s.buffer = b; s.playbackRate.value = rate; g.gain.value = volume / (1 + voices * 0.12); // many at once get a little softer each
  f.type = 'lowpass'; f.frequency.value = 2600 + bright * 13000; p.pan.value = pan;
  s.connect(f).connect(g).connect(p).connect(ctx.destination); voices++; s.onended = () => { voices--; p.disconnect(); }; s.start();
};
