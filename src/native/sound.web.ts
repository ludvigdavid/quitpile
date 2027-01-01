// Web Audio with the sounds decoded in advance. Audio elements stall Safari for many milliseconds at every play.
import { FILES, type Sound } from './sounds';

let ctx: AudioContext | null = null;
const buffers: Partial<Record<Sound, AudioBuffer>> = {};
/** Gets the sounds ready before the first tap, while the loading page shows. A missing sound is no reason to stop. */
export const loadSounds = () => {
  const d = new OfflineAudioContext(1, 1, 44100);
  return Promise.all((Object.keys(FILES) as Sound[]).map(async n => {
    try { const f = FILES[n] as string | { uri: string }; buffers[n] = await d.decodeAudioData(await (await fetch(typeof f === 'string' ? f : f.uri)).arrayBuffer()); } catch { /* without this one */ }
  }));
};
/** Browsers allow sound only after a tap. */
export const initSound = () => {
  const begin = () => {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; } // Safari pauses it in the background
    try { ctx = new AudioContext(); ctx.resume().catch(() => {}); } catch { /* no sound */ }
  };
  for (const e of ['pointerdown', 'pointerup', 'touchend']) document.addEventListener(e, begin); // an iPhone counts only the lifted finger
};
export const play = (name: Sound, volume: number) => {
  const b = buffers[name];
  if (!ctx || !b || ctx.state !== 'running') return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = b; g.gain.value = volume; s.connect(g).connect(ctx.destination); s.start();
};
