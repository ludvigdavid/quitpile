process.env.TZ = 'Europe/Stockholm';
import test from 'node:test'; import assert from 'node:assert/strict';
const S = await import('../src/engine/time.ts');
const t = (...a) => new Date(a[0], a[1] - 1, ...a.slice(2)).getTime(), say = (a, b) => S.inWords(S.parts(a, b));
test('counts up in the largest parts', () => {
  const q = t(2026, 10, 22, 9, 0);
  assert.equal(say(q, q), '0 min'); assert.deepEqual(S.parts(q, q + 12500), [{ n: 0, unit: 'min' }, { n: 12, unit: 'sec' }]);
  assert.equal(say(q, t(2026, 10, 22, 16, 12)), '7 hours, 12 min'); assert.equal(say(q, t(2026, 10, 23, 8, 59)), '23 hours, 59 min'); assert.equal(say(q, t(2026, 10, 23, 9, 0)), '1 day');
  assert.deepEqual(S.parts(q, t(2026, 10, 23, 9, 30)), [{ n: 1, unit: 'day' }, { n: 0, unit: 'hour' }]); // both stay, so the page doesn't jump
  assert.equal(say(q, t(2026, 10, 29, 9, 0)), '1 week'); assert.equal(say(q, t(2026, 11, 21, 10, 0)), '4 weeks, 2 days');
  assert.equal(say(q, t(2027, 1, 1, 10, 0)), '2 months, 1 week, 3 days'); assert.equal(say(q, t(2027, 1, 1, 8, 0)), '2 months, 1 week, 2 days');
  assert.equal(say(q, t(2027, 10, 22, 9, 0)), '1 year'); assert.equal(say(q, t(2029, 12, 30, 9, 0)), '3 years, 2 months, 1 week, 1 day');
});
test('short months, leap days and clock changes', () => {
  assert.equal(say(t(2027, 1, 31, 9), t(2027, 2, 28, 9)), '1 month'); assert.equal(say(t(2028, 2, 29, 9), t(2029, 2, 28, 9)), '1 year');
  assert.equal(say(t(2027, 3, 27, 9), t(2027, 3, 28, 9)), '1 day'); assert.equal(say(t(2027, 10, 30, 9), t(2027, 10, 31, 9)), '1 day'); assert.equal(say(t(2027, 10, 30, 9), t(2027, 10, 31, 8, 30)), '23 hours, 30 min'.replace('23', '24'));
});
test('never goes backwards, hour by hour for three years', () => {
  const q = t(2026, 1, 31, 23, 30), size = { year: 400, month: 31.5, week: 7, day: 1, hour: 1 / 25, min: 1 / 1600, sec: 0 }; let last = -1;
  for (let h = 0; h < 26300; h++) { const v = S.parts(q, q + h * 36e5).reduce((a, p) => a + p.n * size[p.unit], 0); assert.ok(v >= last - 1e-9, `${h}: ${v} < ${last}`); last = v; }
});
test('start again keeps the longest time and can be undone for a day', () => {
  const a = S.start(1e12), b = S.again(a, 1e12 + 5e8); assert.equal(S.longest(b, b.since + 10), 5e8); assert.ok(S.canUndo(b, b.since + 1000)); assert.ok(!S.canUndo(b, b.since + 9e7)); assert.deepEqual(S.undo(b), a); assert.ok(!S.canUndo(a, 2e12));
  assert.deepEqual(S.quitAt(b, 1e12 + 2e8).past, [[1e12, 1e12 + 2e8]]); assert.deepEqual(S.quitAt(b, 9e11).past, []);
});
test('money and cigarettes', () => {
  const D = 864e5, h = { perDay: 15, packPrice: 75, perPack: 20 }, q = t(2027, 6, 1); let s = S.start(q); assert.equal(S.saved(s, q + D), 0);
  s = S.setHabit(s, h, q + 2 * D); assert.equal(S.saved(s, q + 10 * D), 562.5); assert.equal(S.notSmoked(s, q + 10 * D), 150); // the first answer counts from the start
  s = S.setHabit(s, { ...h, packPrice: 100 }, q + 10 * D); assert.equal(S.saved(s, q + 12 * D), 712.5); // a new price from then on
  s = S.again(s, q + 12 * D); assert.equal(S.saved(s, q + 14 * D), 862.5); // starting again takes nothing away
  assert.equal(S.money(39262.5, 'kr'), '39\u00a0262\u00a0kr'); assert.equal(S.money(12, '€'), '€12'); assert.equal(S.readNumber('7,5'), 7.5); assert.equal(S.readNumber('x'), null);
});
test('marking a day only fills the calendar', () => {
  const s = S.start(1e12), m = S.mark(s, '2027-01-01'); assert.deepEqual(m.days, { '2027-01-01': true }); assert.equal(m.since, s.since); assert.deepEqual(S.mark(m, '2027-01-01'), s);
});
test('a piggy bank save keeps quit date, days, prices and currency', () => {
  const old = { v: 1, quitDate: '2026-12-20', habits: [{ from: '2026-12-20', perDay: 15, packPrice: 75, perPack: 20 }, { from: '2026-12-25', perDay: 15, packPrice: 80, perPack: 20 }], days: { '2026-12-20': 'free', '2026-12-21': 'slip' }, currency: '€', goal: null };
  const s = S.upgrade(old); assert.equal(s.since, t(2026, 12, 20)); assert.deepEqual(s.days, { '2026-12-20': true }); assert.equal(s.habits[1].from, t(2026, 12, 25)); assert.equal(s.currency, '€'); assert.equal(S.saved(s, t(2026, 12, 26)), 5 * 56.25 + 60);
  assert.equal(S.upgrade({ nonsense: 1 }), null); assert.equal(S.upgrade(null), null); assert.deepEqual(S.upgrade(JSON.parse(JSON.stringify(s))), s);
});
test('the lungs: steps come in order, each with a source', async () => {
  const L = await import('../src/engine/lungs.ts'), D = 864e5; assert.ok(L.STEPS.every((s, i) => s.source.url.startsWith('https://') && (!i || s.day > L.STEPS[i - 1].day)));
  assert.equal(L.reached(-1), 0); assert.equal(L.reached(0), 1); assert.equal(L.reached(3 * D), 2); assert.equal(L.reached(71 * D), 4); assert.equal(L.reached(4000 * D), 7);
});
