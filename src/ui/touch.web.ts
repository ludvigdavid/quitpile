const HELD = '[data-testid="check"],[data-testid="pig"]', INPUT = 'input,textarea';
const typing = (t: EventTarget | null) => { const e = t instanceof Element ? t : (t as Node | null)?.parentElement; return !!e?.closest(INPUT); };
/** A held finger must never mark text or open a menu, except where you type. On an iPhone CSS alone (tools/web.sh) isn't enough: only a cancelled touch stops the long press. */
export const noMarking = () => {
  document.addEventListener('touchstart', e => { if (e.cancelable && e.target instanceof Element && e.target.closest(HELD)) e.preventDefault(); }, { passive: false, capture: true });
  for (const n of ['selectstart', 'contextmenu', 'dragstart']) document.addEventListener(n, e => { if (!typing(e.target)) e.preventDefault(); });
  document.addEventListener('selectionchange', () => { const s = getSelection(); if (s && !s.isCollapsed && !typing(document.activeElement)) s.removeAllRanges(); });
};
