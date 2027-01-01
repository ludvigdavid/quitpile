import { createElement, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Drift } from './Drifter';
import { useTaste } from './taste';

const css = document.createElement('style');
css.textContent = '@keyframes drift{from{transform:translate(0,0) rotate(0deg)}to{transform:translate(var(--x),var(--y)) rotate(var(--r))}}@keyframes breathe{from{transform:scale(.95)}to{transform:scale(1.04)}}@media (prefers-reduced-motion:reduce){.loop{animation:none!important}}';
document.head.append(css);
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
export const useStill = () => calm.matches;
let zero: CSSNumberish | null = null;
/** The browser's own animation: no JavaScript per frame, and it pauses when the page is hidden. Another pace changes the speed from where it is, without a jump. All share one beginning, so the copy of a wave in the strip at the top (Edge.web.tsx) lies exactly on it. */
export const Drifter = ({ x, y, turn = 0, time, style, children }: Drift) => {
  const { pace } = useTaste(), first = useRef(pace).current, box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { zero ??= document.timeline.currentTime; box.current!.getAnimations().forEach(a => { a.startTime = zero; }); }, []);
  useEffect(() => { if (pace !== first || box.current?.dataset.pace) { box.current!.dataset.pace = '1'; box.current!.getAnimations().forEach(a => a.updatePlaybackRate(pace / first)); } }, [pace]);
  return createElement('div', { ref: box, className: 'loop', style: { ...(style as CSSProperties), '--x': `${x}px`, '--y': `${y}px`, '--r': `${turn}deg`, animation: `drift ${time / first}s ease-in-out infinite alternate`, willChange: 'transform' } }, children);
};
/** Breathes: grows and shrinks a little. */
export const Breathe = ({ time, children }: { time: number; children: ReactNode }) => createElement('div', { className: 'loop', style: { animation: `breathe ${time}s ease-in-out infinite alternate`, willChange: 'transform' } }, children);
