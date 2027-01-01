import { createElement, type CSSProperties, type ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import type { Drift } from './Drifter';

const css = document.createElement('style');
css.textContent = '@keyframes drift{from{transform:scale(var(--f))}to{transform:translate(var(--x),var(--y)) scale(var(--s))}}@media (prefers-reduced-motion:reduce){.drift{animation:none!important}}';
document.head.append(css);
/** The browser's own animation: no JavaScript per frame, and it pauses when the page is hidden. */
export const Drifter = ({ x = 0, y = 0, from = 1, scale = from, time, style, children }: Drift & { style: ViewStyle; children: ReactNode }) =>
  createElement('div', { className: 'drift', style: { ...(style as CSSProperties), '--x': `${x}px`, '--y': `${y}px`, '--s': scale, '--f': from, transform: `scale(${from})`, animation: `drift ${time}s ease-in-out infinite alternate`, willChange: 'transform' } }, children);
