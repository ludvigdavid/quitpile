import { createElement, useLayoutEffect, useRef, type ReactNode } from 'react';
// @ts-expect-error the types of react-dom are not installed
import { createPortal } from 'react-dom';

/** The strip that keeps iOS from blurring the top (#edge) lies over the pages. It shows the same background as they do, at the same place, so waves pass through it and it can't be seen. It follows the scrolling in every frame, without React and React Native's slower scroll events. */
export const Edge = ({ width, height, children }: { width: number; height: number; children: ReactNode }) => {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const page = document.querySelector('[data-testid="page"]'); if (!page) return;
    let frame = 0, last = -1, moved = 0;
    const follow = (t: number) => {
      const y = page.scrollTop; if (y !== last) { last = y; moved = t; box.current!.style.transform = `translate3d(0,${-y}px,0)`; }
      frame = t - moved < 400 ? requestAnimationFrame(follow) : 0;
    };
    const wake = () => { cancelAnimationFrame(frame); follow(performance.now()); }; // at once, before this frame is drawn
    wake(); page.addEventListener('scroll', wake, { passive: true }); return () => { cancelAnimationFrame(frame); page.removeEventListener('scroll', wake); };
  }, []);
  return createPortal(createElement('div', { ref: box, style: { position: 'absolute', top: 0, left: `calc(50% - ${width / 2}px)`, width, height, willChange: 'transform' } }, children), document.getElementById('edge')!);
};
