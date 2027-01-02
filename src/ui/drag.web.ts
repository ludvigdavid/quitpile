import { useEffect, useRef, type RefObject } from 'react';
import type { Drag } from './drag';

const HOLD = 320, SLIP = 8; // ms, px
/** Hold, then drag. Until the hold is over the page scrolls as usual; after it the page stands still. */
export const useDrag = (box: RefObject<unknown>, drag: Drag) => {
  const d = useRef(drag); d.current = drag;
  useEffect(() => {
    const e = box.current as unknown as HTMLElement | null; if (!e) return;
    let x = 0, y = 0, on = false, id = 0;
    const down = (a: number, b: number) => { x = a; y = b; clearTimeout(id); id = window.setTimeout(() => { on = true; d.current.start(); }, HOLD); };
    const move = (a: number, b: number) => { if (on) d.current.move(a - x, b - y); else if (Math.hypot(a - x, b - y) > SLIP) clearTimeout(id); };
    const up = () => { clearTimeout(id); if (!on) return false; on = false; d.current.end(); return true; };
    const ts = (t: TouchEvent) => { if (t.touches.length === 1) down(t.touches[0].clientX, t.touches[0].clientY); else up(); }, tm = (t: TouchEvent) => { if (on && t.cancelable) t.preventDefault(); move(t.touches[0].clientX, t.touches[0].clientY); }, te = (t: TouchEvent) => { if (up() && t.cancelable) t.preventDefault(); };
    const mm = (m: MouseEvent) => move(m.clientX, m.clientY), mu = () => { up(); removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); }, md = (m: MouseEvent) => { if (m.button) return; down(m.clientX, m.clientY); addEventListener('mousemove', mm); addEventListener('mouseup', mu); };
    e.addEventListener('touchstart', ts, { passive: true }); e.addEventListener('touchmove', tm, { passive: false }); e.addEventListener('touchend', te); e.addEventListener('touchcancel', te); e.addEventListener('mousedown', md);
    return () => { mu(); e.removeEventListener('touchstart', ts); e.removeEventListener('touchmove', tm); e.removeEventListener('touchend', te); e.removeEventListener('touchcancel', te); e.removeEventListener('mousedown', md); };
  }, []);
  return {};
};
