import { createElement, type CSSProperties } from 'react';
import type { Breath as B, Drift } from './Drifter';

const css = document.createElement('style');
css.textContent = '@keyframes drift{to{transform:translate(var(--x),var(--y))}}@keyframes breath{to{transform:scale(1.018)}}@media (prefers-reduced-motion:reduce){.loop{animation:none!important}}';
document.head.append(css);
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
export const useStill = () => calm.matches;
/** The browser's own animation: no JavaScript per frame, and it pauses when the page is hidden. */
export const Drifter = ({ x, y, time, style, children }: Drift) =>
  createElement('div', { className: 'loop', style: { ...(style as CSSProperties), '--x': `${x}px`, '--y': `${y}px`, animation: `drift ${time}s ease-in-out infinite alternate`, willChange: 'transform' } }, children);
export const Breath = ({ time, style, children }: Parameters<typeof B>[0]) =>
  createElement('div', { className: 'loop', style: { ...(style as CSSProperties), animation: `breath ${time}s ease-in-out infinite alternate` } }, children);
