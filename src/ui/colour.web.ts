/** The page around the app gets these colours, and so does the next loading page (tools/load.html, tools/web.sh). */
export const keepLook = (fill: string, page: string, dark: boolean, theme?: string) => {
  document.documentElement.classList.toggle('dark', dark); document.querySelector('meta[name=theme-color]')?.setAttribute('content', page);
  try { localStorage.setItem('quitpile-accent', fill); if (theme) localStorage.setItem('quitpile-theme', theme); else localStorage.removeItem('quitpile-theme'); } catch { /* the usual colours then */ }
};
