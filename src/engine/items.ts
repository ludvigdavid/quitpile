// A reward can be several things, each with a time. It is kept as one line of text, "Dinner + Massage (30 min)", so what was written before, and a phone with an older version, can read it too.
export type Item = { what: string; /** How long, in units. Empty for none. */ long: string; unit: 'min' | 'hr' };
export const UNITS = ['min', 'hr'] as const;
export const itemsOf = (text: string): Item[] => text.split(' + ').map(t => { const [, what, long, unit] = t.match(/^(.*\S) ?\((\d+(?:\.\d+)?) (min|hr)\)$/) ?? []; return what ? { what, long, unit: unit as Item['unit'] } : { what: t, long: '', unit: 'min' as const }; });
export const timeOf = (i: Item) => (Number(i.long) > 0 ? `${i.long.replace(/\.$/, '')} ${i.unit}` : '');
export const textOf = (all: Item[]) => all.map(i => ({ ...i, what: i.what.replace(/\s+/g, ' ').trim() })).filter(i => i.what).map(i => i.what + (timeOf(i) && ` (${timeOf(i)})`)).join(' + ');
/** In a sentence. */
export const told = (text: string) => text.split(' + ').join(', ');
