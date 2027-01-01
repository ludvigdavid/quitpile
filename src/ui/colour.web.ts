/** Next time's loading page (tools/load.html) has the same colour. */
export const keepAccent = (color: string) => { try { localStorage.setItem('quitpile-accent', color); localStorage.removeItem('quitpile-look'); } catch { /* the usual colour then */ } };
