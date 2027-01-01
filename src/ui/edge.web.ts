/** The strip at the top (#edge, tools/web.sh), the browser's own bars and next time's loading page (tools/load.html) follow the look. */
export const colourEdge = (top: string, look: string[]) => {
  for (const e of [document.getElementById('edge'), document.body, document.documentElement]) if (e) e.style.backgroundColor = top;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', top);
  try { localStorage.setItem('quitpile-look', look.join()); } catch { /* the standard look then */ }
};
