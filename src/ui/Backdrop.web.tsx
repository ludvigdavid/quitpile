import { createElement, memo } from 'react';
import { PATHS, SCATTER, TILE } from './icons';

const css = document.createElement('style');
css.textContent = `@keyframes wander{to{transform:translate(-${TILE}px,-${TILE}px)}}@media (prefers-reduced-motion:reduce){.wander{animation:none!important}}`;
document.head.append(css);
/** Faint icons all over the page that wander slowly. One picture that repeats, moved by the browser itself. */
export const Backdrop = memo(function Backdrop({ color }: { color: string }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".13">${SCATTER.map(([n, x, y, turn, size]) => `<path transform="translate(${x} ${y}) scale(${size / 24}) rotate(${turn} 12 12)" d="${PATHS[n]}"/>`).join('')}</svg>`;
  return createElement('div', { 'aria-hidden': true, style: { position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' } }, createElement('div', { className: 'wander', style: { position: 'absolute', left: 0, top: 0, right: -TILE, bottom: -TILE, backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, animation: 'wander 46s linear infinite', willChange: 'transform' } }));
});
