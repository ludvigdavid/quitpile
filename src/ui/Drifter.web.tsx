import { createElement, type CSSProperties, type ReactNode } from 'react';
import type { Drift } from './Drifter';

const css = document.createElement('style');
css.textContent = '@keyframes drift{from{transform:translate(0,0) rotate(0deg)}to{transform:translate(var(--x),var(--y)) rotate(var(--r))}}@keyframes breathe{from{transform:scale(.95)}to{transform:scale(1.04)}}@media (prefers-reduced-motion:reduce){.loop{animation:none!important}}';
document.head.append(css);
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
export const useStill = () => calm.matches;
/** The browser's own animation: no JavaScript per frame, and it pauses when the page is hidden. */
export const Drifter = ({ x, y, turn = 0, time, style, children }: Drift) =>
  createElement('div', { className: 'loop', style: { ...(style as CSSProperties), '--x': `${x}px`, '--y': `${y}px`, '--r': `${turn}deg`, animation: `drift ${time}s ease-in-out infinite alternate`, willChange: 'transform' } }, children);
/** Breathes: grows and shrinks a little. */
export const Breathe = ({ time, children }: { time: number; children: ReactNode }) => createElement('div', { className: 'loop', style: { animation: `breathe ${time}s ease-in-out infinite alternate`, willChange: 'transform' } }, children);
