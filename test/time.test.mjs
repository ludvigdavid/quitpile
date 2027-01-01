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
  const q = t(2027, 3, 1, 9), n = t(2027, 3, 7, 12), a = S.mark(S.start(q), '2027-03-07'), b = S.again(a, n); assert.equal(S.inWords(S.longest(b, n + 10)), '6 days'); assert.ok(S.canUndo(b, n + 1000)); assert.ok(!S.canUndo(b, n + 9e7)); assert.ok(!S.canUndo(a, n));
  assert.equal(S.inWords(S.counted(a, n)), '1 week'); assert.equal(S.inWords(S.counted(b, n + 6e4)), '1 min'); assert.deepEqual(S.undo(b), a);
});
test('a press counts today in, midnight catches up, and nothing goes backwards', () => {
  const q = t(2027, 3, 1, 20), at = (d, h, mi = 0) => t(2027, 3, d, h, mi), says = (s, n) => S.inWords(S.counted(s, n)), day = d => `2027-03-${String(d).padStart(2, '0')}`; let s = S.start(q);
  assert.equal(says(s, at(1, 23)), '3 hours'); assert.equal(says(S.mark(s, day(1)), at(1, 23)), '1 day'); assert.equal(says(S.mark(s, day(1)), at(2, 0)), '1 day'); // the first day
  assert.equal(says(s, at(2, 8)), '12 hours'); assert.equal(says(S.mark(s, day(2)), at(2, 8)), '2 days'); // the quit day wasn't marked
  assert.equal(says(s, at(4, 8)), '3 days'); const m = S.mark(s, day(4)); assert.equal(says(m, at(4, 8)), '4 days'); assert.equal(says(m, at(4, 23, 59)), '4 days'); assert.equal(says(m, at(5, 0)), '4 days'); assert.equal(says(s, at(5, 0)), '4 days'); assert.equal(says(S.mark(m, day(4)), at(4, 9)), '3 days');
  assert.equal(says(s, at(7, 9)), '6 days'); assert.equal(says(S.mark(s, day(7)), at(7, 9)), '1 week'); assert.equal(says(S.mark(s, day(31)), at(31, 9)), '1 month'); assert.equal(says(s, at(31, 9)), '4 weeks, 2 days');
  s = S.setHabit(s, { perDay: 20, packPrice: 60, perPack: 20 }, q); const c = S.mark(s, day(4)); assert.equal(S.saved(c, S.until(c, at(4, 8))), S.saved(s, at(5, 0))); assert.equal(S.until(s, at(4, 8)), at(4, 8));
  assert.equal(says(S.start(at(5, 0)), at(4, 23)), '1 hour'); // quitting lies ahead
  const size = { year: 400, month: 31.5, week: 7, day: 1, hour: 1 / 25, min: 1 / 1600, sec: 0 }; // over both clock changes and every month end, marked some evenings
  for (const from of [t(2027, 1, 31, 23, 30), t(2027, 10, 31, 0), t(2027, 3, 27, 12)]) { let w = S.start(from), last = -1; for (let h = 0; h < 9500; h++) { const now = from + h * 36e5, d = new Date(now), k = S.key(d); if (d.getHours() === 21 && d.getDate() % 3 && !w.days[k]) w = S.mark(w, k); const v = S.counted(w, now).reduce((a, p) => a + p.n * size[p.unit], 0); assert.ok(v >= last - 1e-9, `${d}: ${v} < ${last}`); last = v; } }
});
test('the clock under the big letters', () => {
  const q = t(2027, 3, 1, 20), s = S.start(q), day = d => `2027-03-0${d}`, says = (s, n) => { const c = S.clock(s, n); return c && `${c.text} ${c.what}`; };
  assert.equal(says(s, q + 9000), null); assert.equal(says(s, q + 2 * 36e5 + 9000), '09 sec'); assert.equal(says(S.mark(s, day(1)), q + 2 * 36e5 + 9000), '02:00:09 today');
  const n = t(2027, 3, 4, 14, 12, 33); assert.equal(says(s, n), '14:12:33 today'); assert.equal(says(S.mark(s, day(4)), n), '14:12:33 today'); assert.equal(says(S.mark(s, day(4)), t(2027, 3, 5)), '00:00:00 today'); assert.equal(says(s, q - 5), null);
});
test('another quit time', () => {
  const b = S.again(S.start(1e12), 1e12 + 5e8);
  assert.deepEqual(S.quitAt(b, 1e12 + 2e8).past, [[1e12, 1e12 + 2e8]]); assert.deepEqual(S.quitAt(b, 9e11).past, []);
});
test('money and cigarettes', () => {
  const D = 864e5, h = { perDay: 15, packPrice: 75, perPack: 20 }, q = t(2027, 6, 1); let s = S.start(q); assert.equal(S.saved(s, q + D), 0);
  s = S.setHabit(s, h, q + 2 * D); assert.equal(S.saved(s, q + 10 * D), 562.5); assert.equal(S.notSmoked(s, q + 10 * D), 150); // the first answer counts from the start
  s = S.setHabit(s, { ...h, packPrice: 100 }, q + 10 * D); assert.equal(S.saved(s, q + 12 * D), 712.5); // a new price from then on
  s = S.again(s, q + 12 * D); assert.equal(S.saved(s, q + 14 * D), 862.5); // starting again takes nothing away
  assert.equal(S.money(39262.5, 'kr'), '39\u00a0262\u00a0kr'); assert.equal(S.money(12, '€'), '€12'); assert.equal(S.readNumber('7,5'), 7.5); assert.equal(S.readNumber('x'), null);
});
test('marking another day only fills the calendar', () => {
  const s = S.start(1e12), m = S.mark(s, '2027-01-01'); assert.deepEqual(m.days, { '2027-01-01': true }); assert.equal(m.since, s.since); assert.deepEqual(S.mark(m, '2027-01-01'), s);
});
test('a piggy bank save keeps quit date, days, prices and currency', () => {
  const old = { v: 1, quitDate: '2026-12-20', habits: [{ from: '2026-12-20', perDay: 15, packPrice: 75, perPack: 20 }, { from: '2026-12-25', perDay: 15, packPrice: 80, perPack: 20 }], days: { '2026-12-20': 'free', '2026-12-21': 'slip' }, currency: '€', goal: null };
  const s = S.upgrade(old); assert.equal(s.since, t(2026, 12, 20)); assert.deepEqual(s.days, { '2026-12-20': true }); assert.equal(s.habits[1].from, t(2026, 12, 25)); assert.equal(s.currency, '€'); assert.equal(S.saved(s, t(2026, 12, 26)), 5 * 56.25 + 60);
  assert.equal(S.upgrade({ nonsense: 1 }), null); assert.equal(S.upgrade(null), null); assert.deepEqual(S.upgrade(JSON.parse(JSON.stringify(s))), s);
});
test('the lungs: time towards each step, each with a source', async () => {
  const L = await import('../src/engine/lungs.ts'), H = 36e5, D = 24 * H, [co, better, cough, , half] = L.STEPS; assert.ok(L.STEPS.every((s, i) => s.source.url.startsWith('https://') && (!i || s.day > L.STEPS[i - 1].day)));
  assert.equal(L.next(-1), 0); assert.equal(L.progress(co, -1), 0); assert.equal(L.next(6 * H), 0); assert.equal(L.progress(co, 6 * H), 0.5); assert.equal(L.next(12 * H), 1); assert.equal(L.next(84 * D), 2); assert.equal(L.next(9999 * D), 4);
  assert.equal(L.percent(L.progress(better, 84 * D - 1), 3), '99.999'); assert.equal(L.percent(1, 3), '100'); assert.equal(L.percent(0.29, 0), '29'); assert.equal(L.percent(0.0468, 1), '4.6');
  assert.equal(L.left(better, 63 * D), '21 days left'); assert.equal(L.left(co, 11.5 * H), '30 min left'); assert.equal(L.left(cough, 84 * D), '10 months left'); assert.equal(L.left(half, 0), '15 years left'); assert.equal(L.left(co, 13 * H), 'Reached');
});
