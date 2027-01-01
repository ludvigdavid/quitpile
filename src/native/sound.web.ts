// Web Audio with the sounds decoded in advance. Audio elements stall Safari for many milliseconds at every play.
import { FILES, type Sound } from './sounds';

let ctx: AudioContext | null = null;
const buffers: Partial<Record<Sound, AudioBuffer>> = {};
/** Browsers allow sound only after a tap. */
export const initSound = () => {
  const begin = () => {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; } // Safari pauses it in the background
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
export const play = (name: Sound, volume: number) => {
  const b = buffers[name];
  if (!ctx || !b || ctx.state !== 'running') return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = b; g.gain.value = volume; s.connect(g).connect(ctx.destination); s.start();
};
