const DAY = {
  page: '#FFFFFF', card: '#FFFFFF', sheet: '#FFFFFF', ink: '#1A1F27', soft: '#667080', faint: '#C6CCD5', line: '#EDF0F3', field: '#F3F5F8', /** What should be found but not noticed, on field. */ quiet: '#7F8998', scrim: 'rgba(20,27,40,.35)',
  /** Soft, and only downwards: it may not reach up or sideways over what lies next to a cell (12 px away), or it falls on top of a button there. */
  shadow: '0px 1px 3px rgba(24,32,48,0.09), 0px 10px 18px -9px rgba(24,32,48,0.17)', /** Under what is dragged or floats. */ lift: '0px 2px 6px rgba(24,32,48,0.10), 0px 14px 30px rgba(24,32,48,0.20)',
  /** A locked badge: its letters, tails, edge, face and rim. */ off: { ink: '#A3ACB9', tails: '#DDE1E7', edge: '#E6E9EE', face: '#F1F3F6', rim: '#FFFFFF' },
};
/** Shadows don't show here, so the cells are lighter than the page. tools/web.sh has the same page colour. */
const NIGHT: typeof DAY = {
  page: '#0E1115', card: '#1B2027', sheet: '#1B2027', ink: '#F2F4F7', soft: '#A0AAB8', faint: '#566070', line: '#2B323C', field: '#272E37', quiet: '#8792A1', scrim: 'rgba(0,0,0,.6)',
  shadow: '0px 1px 2px rgba(0,0,0,0.3)', lift: '0px 2px 6px rgba(0,0,0,0.35), 0px 14px 30px rgba(0,0,0,0.55)',
  off: { ink: '#7B8696', tails: '#2F3742', edge: '#343D49', face: '#262D36', rim: '#4A5564' },
};
/** The colours of the page right now. Read them while drawing and never keep them in a StyleSheet: paint() changes them, and the new Taste that comes with it draws everything again. */
export const C = { ...DAY };
export const paint = (dark: boolean) => { Object.assign(C, dark ? NIGHT : DAY); };
/** The one colour next to white. color has white letters on it, night is for letters and lines on dark. */
export const ACCENTS = [{ name: 'Green', color: '#0A8558', night: '#3CCB94' }, { name: 'Blue', color: '#2563EB', night: '#7FA9FF' }, { name: 'Rose', color: '#D62B5B', night: '#FF7D9F' }, { name: 'Violet', color: '#7443DB', night: '#B394FF' }, { name: 'Orange', color: '#C2500B', night: '#FF9A55' }] as const;
export const accentOf = (name?: string) => ACCENTS.find(a => a.name === name) ?? ACCENTS[0];
/** A colour between two, k of the way from a to b. */
export const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
