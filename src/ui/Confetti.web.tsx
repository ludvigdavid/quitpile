import { createElement, useEffect, useRef } from 'react';
import { pieces } from './confetti';
import { useStill } from './motion';

/** Throws confetti each time shot goes up. The browser animates it by itself (transform and opacity), so it stays smooth on a phone. */
export const Confetti = ({ shot, x, y, width, colors }: { shot: number; x: number; y: number; width: number; colors: string[] }) => {
  const box = useRef<HTMLDivElement>(null), still = useStill();
  useEffect(() => {
    if (!shot || still) return;
    for (const p of pieces(72, width, colors)) {
      const e = document.createElement('i'); e.style.cssText = `position:absolute;left:${-p.w / 2}px;top:${-p.h / 2}px;width:${p.w}px;height:${p.h}px;border-radius:${p.round ? '50%' : '2px'};background:${p.color};will-change:transform,opacity`; box.current!.append(e);
      e.animate(p.path.map(k => ({ transform: `translate(${k.x.toFixed(1)}px,${k.y.toFixed(1)}px) rotate(${k.turn.toFixed(0)}deg) scaleY(${k.flip.toFixed(2)})`, opacity: k.fade })), { duration: p.time * 1000, fill: 'forwards' }).finished.then(() => e.remove(), () => e.remove());
    }
  }, [shot]);
  return createElement('div', { ref: box, 'aria-hidden': true, style: { position: 'absolute', left: x, top: y, width: 0, height: 0, pointerEvents: 'none', zIndex: 5 } });
};
