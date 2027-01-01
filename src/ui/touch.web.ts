const INPUT = 'input,textarea';
const typing = (t: EventTarget | null) => { const e = t instanceof Element ? t : (t as Node | null)?.parentElement; return !!e?.closest(INPUT); };
/** A held finger must never mark text or open a menu, except where you type. CSS does most of it (tools/web.sh). */
export const noMarking = () => {
  for (const n of ['selectstart', 'contextmenu', 'dragstart']) document.addEventListener(n, e => { if (!typing(e.target)) e.preventDefault(); });
  document.addEventListener('selectionchange', () => { const s = getSelection(); if (s && !s.isCollapsed && !typing(document.activeElement)) s.removeAllRanges(); });
};
