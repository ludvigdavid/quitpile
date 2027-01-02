import { useWindowDimensions } from 'react-native';
import { blast, pieces } from './confetti';
import { MOST, type Throw } from './party';
import { pop } from './sound';

const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
let box: HTMLDivElement | undefined, alive = 0;
/** Throws confetti from a place on the screen, above everything. The browser animates it by itself (transform and opacity), so it stays smooth on a phone. */
export const party: Throw = ({ x, y }, { n = 64, width = 120, wait = 0, hard, silent, paper } = {}) => {
  if (wait) { setTimeout(() => party({ x, y }, { n, width, hard, silent, paper }), wait); return; }
  if (!silent) pop(hard); // also when she wants less motion
  if (paper) n = Math.min(n, MOST - alive);
  if (calm.matches || alive + n > MOST) return;
  if (!box) { box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:10000'; document.body.append(box); }
  alive += n; const all = document.createDocumentFragment(), go: (() => void)[] = [];
  for (const p of paper ? blast(n, paper) : pieces(n, width)) {
    const e = document.createElement('i'); e.style.cssText = `position:absolute;left:${x - p.w / 2}px;top:${y - p.h / 2}px;width:${p.w}px;height:${p.h}px;border-radius:${p.round ? '50%' : '2px'};background:${p.color};will-change:transform,opacity`; all.append(e);
    const gone = () => { e.remove(); alive--; };
    go.push(() => e.animate(p.path.map((k, i) => ({ offset: p.at?.[i], transform: `translate(${k.x.toFixed(1)}px,${k.y.toFixed(1)}px) rotate(${k.turn.toFixed(0)}deg) scaleY(${k.flip.toFixed(2)})`, opacity: k.fade })), { duration: p.time * 1000, fill: 'forwards' }).finished.then(gone, gone));
  }
  box.append(all); go.forEach(f => f());
};
/** Only the phone needs a place for it. */
export const ConfettiLayer = () => null;
export const useScreen = useWindowDimensions;
