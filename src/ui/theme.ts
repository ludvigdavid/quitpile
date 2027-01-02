export const C = { page: '#FFFFFF', card: '#FFFFFF', ink: '#1A1F27', soft: '#667080', faint: '#C6CCD5', line: '#EDF0F3', field: '#F3F5F8' };
/** Soft, and only downwards: it may not reach up or sideways over what lies next to a cell (12 px away), or it falls on top of a button there. */
export const SHADOW = '0px 1px 3px rgba(24,32,48,0.09), 0px 10px 18px -9px rgba(24,32,48,0.17)';
/** The one colour next to white. All are dark enough for white letters on them. */
export const ACCENTS = [{ name: 'Green', color: '#0A8558' }, { name: 'Blue', color: '#2563EB' }, { name: 'Rose', color: '#D62B5B' }, { name: 'Violet', color: '#7443DB' }, { name: 'Orange', color: '#C2500B' }] as const;
export const accentOf = (name?: string) => ACCENTS.find(a => a.name === name) ?? ACCENTS[0];
/** A colour between two, k of the way from a to b. */
export const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
