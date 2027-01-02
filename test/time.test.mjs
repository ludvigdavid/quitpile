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
test('the cells and the clock under them', () => {
  const q = t(2027, 3, 1, 20), s = S.start(q), day = d => `2027-03-0${d}`, says = (s, n) => { const c = S.clock(s, n); return `${c.h}:${c.m}:${c.s} ${c.what}`; }, four = (s, n) => S.cells(s, n).map(c => c.n).join(' ');
  assert.equal(four(s, q + 9000), '0 0 0 0'); assert.equal(says(s, q + 9000), '00:00:09 since you quit'); assert.equal(four(S.mark(s, day(1)), q + 9000), '0 0 0 1'); assert.equal(says(S.mark(s, day(1)), q + 2 * 36e5 + 9000), '02:00:09 today');
  assert.equal(says(s, t(2027, 3, 2, 8)), '12:00:00 since you quit'); assert.equal(S.wholeDays(s, t(2027, 3, 2, 8)), 0);
  const n = t(2027, 3, 4, 14, 12, 33); assert.equal(says(s, n), '14:12:33 today'); assert.equal(says(S.mark(s, day(4)), n), '14:12:33 today'); assert.equal(S.wholeDays(s, n), 3); assert.equal(S.wholeDays(S.mark(s, day(4)), n), 4); assert.equal(says(s, q - 5000), '00:00:05 until you quit');
  assert.equal(four(S.start(t(2025, 10, 24)), t(2027, 1, 1, 12)), '1 2 1 1');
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
test('health: time towards each step, each with a source', async () => {
  const L = await import('../src/engine/health.ts'), H = 36e5, D = 24 * H, by = id => L.STEPS.find(s => s.id === id); assert.ok(L.STEPS.every((s, i) => s.source.url.startsWith('https://') && (!i || s.day >= L.STEPS[i - 1].day)));
  assert.equal(L.progress(by('co'), -1), 0); assert.equal(L.progress(by('co'), 6 * H), 0.5); assert.equal(L.progress(by('lungs'), 90 * D), 1); assert.equal(L.percent(0.99999), '99%'); assert.equal(L.percent(1), '100%'); assert.equal(L.percent(0.29), '29%'); assert.equal(L.percent(0.0468), '4.6%');
  assert.equal(L.left(by('lungs'), 63 * D), '21 days left'); assert.equal(L.left(by('pulse'), 0), '20 min left'); assert.equal(L.left(by('cough'), 84 * D), '10 months left'); assert.equal(L.left(by('half'), 0), '15 years left'); assert.equal(L.left(by('co'), 13 * H), 'Accomplished');
});
test('statistics', async () => {
  const X = await import('../src/engine/stats.ts'), q = t(2026, 10, 27), now = t(2027, 1, 1, 12); let s = S.setHabit(S.start(q), { perDay: 20, packPrice: 60, perPack: 20 }, q);
  assert.deepEqual([99, 100, 249, 2600, 99999].map(n => X.above(n, 100)), [100, 250, 250, 5000, 100000]); const by = id => X.stats(s, now).find(x => x.id === id);
  assert.equal(by('days').value, '66'); assert.equal(by('days').goal, 'Next: 75 days'); assert.equal(by('money').value, S.money(66.5 * 60, 'kr')); assert.equal(by('year').name, 'The first year'); assert.equal(by('longest'), undefined);
  for (const d of ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2026-12-01']) s = S.mark(s, d); assert.deepEqual(X.rows(s, '2027-01-01'), { now: 4, most: 4 }); assert.deepEqual(X.monthMarks(s, '2026-12', '2027-01-01'), { marked: 5, of: 31 }); assert.deepEqual(X.monthMarks(s, '2026-10', '2027-01-01'), { marked: 0, of: 5 });
  s = S.mark(s, '2027-01-01'); assert.equal(by('days').value, '67'); assert.equal(by('money').value, S.money(67 * 60, 'kr')); s = S.again(s, now); assert.ok(by('longest').part < 0.01); assert.ok(X.stats(s, now).every(x => x.part >= 0 && x.part <= 1)); assert.deepEqual(X.stats(S.start(now + 5), now), []);
});
test('badges follow from the save', async () => {
  const B = await import('../src/engine/badges.ts'), q = t(2026, 10, 27, 20), now = t(2027, 1, 1, 12), on = (s, n) => B.badges(s, n).filter(b => b.on).map(b => b.id), by = (s, n, id) => B.badges(s, n).find(b => b.id === id); let s = S.start(q);
  assert.deepEqual(on(s, q + 9000), []); assert.ok(on(S.mark(s, '2026-10-27'), q + 9000).includes('time-1-day')); assert.ok(!on(s, t(2026, 10, 28, 8)).includes('time-1-day')); assert.ok(on(s, t(2026, 10, 28, 20)).includes('time-1-day'));
  assert.ok(by(s, t(2026, 11, 26, 12), 'time-1-month').left === '1 day left' && on(s, t(2026, 11, 27, 1)).includes('time-1-month')); assert.equal(by(s, now, 'time-1-month').on, '2026-11-27'); assert.equal(by(s, now, 'time-2-month').on, '2026-12-27'); assert.equal(by(s, now, 'time-3-month').on, undefined);
  s = S.setHabit(s, { perDay: 20, packPrice: 60, perPack: 20 }, q); assert.equal(by(s, now, 'money-1').on, '2026-10-29'); assert.equal(by(s, now, 'cigarettes-1').on, '2026-10-28'); assert.equal(by(s, now, 'money-4').on, '2026-12-08'); assert.equal(by({ ...s, currency: '€' }, now, 'money-1').name, '€10');
  const before = on(s, now), smoked = S.again(s, now); assert.deepEqual(on(smoked, now + 1000), before); assert.equal(by(smoked, now + 1000, 'money-4').on, '2026-12-08'); assert.ok(by(smoked, now + 1000, 'time-3-month').part < 0.01);
  for (const d of ['2026-12-30', '2026-12-31', '2027-01-01']) s = S.mark(s, d); assert.equal(by(s, now, 'row-3').on, '2027-01-01'); s = S.mark(s, '2027-01-01'); assert.equal(by(s, now, 'row-3').on, undefined); assert.equal(by(s, now, 'row-3').left, '1 day to mark');
  assert.deepEqual(on(S.start(now + 864e5), now), []); const all = B.badges(s, now); assert.equal(new Set(all.map(b => b.id)).size, all.length); assert.ok(all.every(b => b.part >= 0 && (b.part === 1) === !!b.on)); assert.equal(B.finest(all.filter(b => b.on)).id, 'time-2-month');
});
test('vaping: money, steps and badges of its own, and a change keeps what was saved', async () => {
  const X = await import('../src/engine/stats.ts'), B = await import('../src/engine/badges.ts'), L = await import('../src/engine/health.ts'), q = t(2026, 10, 27), now = t(2027, 1, 1, 12), D = 864e5; const vape = { perDay: 1 / 7, packPrice: 70, perPack: 1, vape: 'pod' };
  let v = S.setHabit({ ...S.start(q), quit: 'vape' }, vape, q); assert.equal(Math.round(S.saved(v, q + 14 * D)), 140); assert.ok(Math.abs(S.notVaped(v, q + 14 * D) - 2) < 1e-9); assert.equal(S.notSmoked(v, now), 0);
  const ids = X.stats(v, now).map(x => x.id); assert.ok(ids.includes('vapes') && !ids.includes('cigarettes') && !ids.includes('time')); assert.equal(X.stats(v, now)[0].name, 'Vape-free days'); assert.equal(X.stats(v, now).find(x => x.id === 'vapes').name, 'Pods not used');
  const all = B.badges(v, now); assert.ok(!/smok|cigar/i.test(JSON.stringify(all))); assert.equal(all.filter(b => b.kind === 'body').length, L.VAPE_STEPS.length); assert.equal(all.find(b => b.id === 'vapes-1').name, '1 pod'); assert.equal(all.find(b => b.id === 'vapes-1').on, '2026-11-03');
  const c = S.setHabit(S.start(q), { perDay: 20, packPrice: 60, perPack: 20 }, q), before = S.saved(c, now), moved = S.setHabit({ ...c, quit: 'vape' }, vape, now); assert.ok(Math.abs(S.saved(moved, now) - before) < 1e-6); assert.ok(Math.abs(S.saved(moved, now + 7 * D) - before - 70) < 1e-6); assert.deepEqual(Object.keys(moved.days), Object.keys(c.days));
  const had = B.badges(c, now).filter(b => b.kind === 'cigarettes' && b.on).map(b => b.id); assert.deepEqual(B.badges(moved, now).filter(b => b.kind === 'cigarettes').map(b => b.id), had); assert.ok(Math.abs(S.saved(S.setHabit({ ...c, quit: 'vape' }, vape, now, true), q + 7 * D) - 70) < 1e-6);
  assert.equal(S.upgrade(JSON.parse(JSON.stringify(c))).quit, undefined); assert.equal(S.upgrade(JSON.parse(JSON.stringify(v))).quit, 'vape'); assert.ok(L.VAPE_STEPS.every((s, i, a) => !i || s.day >= a[i - 1].day));
});
test('rewards turned off for every phone are hidden, none opens, and nothing is lost', async () => {
  const R = await import('../src/engine/rewards.ts'), H = await import('../src/engine/home.ts'), at = d => t(2026, 12, 1 + d, 12), q = S.start(t(2026, 12, 1)), a = R.withBadge('time-1-week', 'Massage'), b = R.withBadge('time-1-month', 'Spa'), on = R.sync(q, [a, b], at(2)), off = R.sync(on, [a, b], at(3), true);
  assert.ok(H.home(on).shown.includes('reward')); assert.ok(!H.home(off).shown.includes('reward')); assert.equal(R.due(on, at(8)).length, 1); assert.equal(R.due(off, at(8)).length, 0); assert.equal(R.sync(off, [a, b], at(4), true), off); const back = R.sync(off, [a, b], at(8)); assert.deepEqual(back.rewards, on.rewards); assert.equal(R.due(back, at(8)).length, 1);
  assert.equal(R.differ([a, b], [b, a]), 0); assert.equal(R.differ([R.withBadge('time-1-week', 'Cinema'), b], [a, b]), 1); assert.equal(R.differ([], [a, b]), 2);
});
test('two lists in beta: hers stands on her own badges, and the tester has one apart', async () => {
  const R = await import('../src/engine/rewards.ts'), B = await import('../src/engine/badges.ts'), now = t(2026, 12, 20, 15), w = R.withBadge('time-1-week', 'Massage'), c = R.withBadge('cigarettes-3', 'Spa'), v = { ...S.setHabit(S.start(t(2026, 12, 1)), { perDay: 1, packPrice: 50, perPack: 1, vape: 'pod' }, 0), quit: 'vape', hers: [w, c] };
  const her = R.stand(v, now), all = B.badges(her, now); assert.ok(all.every(b => !b.on)); assert.ok(all.some(b => b.kind === 'cigarettes') && !all.some(b => b.kind === 'vapes')); assert.ok(!B.badges(v, now).some(b => b.kind === 'cigarettes')); assert.deepEqual(her.rewards, [w, c]); assert.equal(her.quit, undefined);
  const mixed = R.receive(R.sync(R.add(v, R.withBadge('time-3-day', 'Book'), now), [w], now), w.id, now); assert.deepEqual(R.own(mixed.rewards).map(r => r.text), ['Book']); assert.deepEqual(R.drafts(mixed, [], now).map(r => r.text), ['Book']); assert.deepEqual(R.plain(mixed.rewards), [w, R.withBadge('time-3-day', 'Book')]);
});
test('a reward of several things, each with a time', async () => {
  const I = await import('../src/engine/items.ts'), R = await import('../src/engine/rewards.ts'), item = (what, long = '', unit = 'min') => ({ what, long, unit });
  for (const t of ['Massage', 'Foot massage (10 min)', 'Full-body massage with cream (1 hr)', 'Dinner + Massage (1.5 hr) + Cinema', 'Bio (2D)', '']) assert.equal(I.textOf(I.itemsOf(t)), t); // what is shared already keeps its text, and so its id
  assert.deepEqual(I.itemsOf('Dinner + Foot massage (10 min)'), [item('Dinner'), item('Foot massage', '10')]); assert.equal(I.textOf([item('  Spa  day ', '2.', 'hr'), item(' '), item('Cinema', '0')]), 'Spa day (2 hr) + Cinema'); assert.equal(I.told('Dinner + Spa (2 hr)'), 'Dinner, Spa (2 hr)');
  const r = R.withBadge('time-1-week', 'Dinner + Spa (2 hr)'); assert.deepEqual(R.fromMessage(R.toCode(r)), [r]);
});
test('the parts on the counter: her order, hidden ones, and those that need an answer', async () => {
  const H = await import('../src/engine/home.ts'); let s = S.start(t(2026, 12, 1)); assert.deepEqual(H.home(s), { shown: ['money', 'health', 'badge', 'row'], hidden: ['days', 'year'] });
  s = H.arrange(S.setHabit(s, { perDay: 10, packPrice: 50, perPack: 20 }, 0), ['time', 'health', 'units']); assert.deepEqual(H.home(s).shown, ['time', 'health', 'units']); const v = { ...s, quit: 'vape' }; assert.deepEqual(H.home(v).shown, ['health', 'units']); assert.deepEqual(H.home({ ...H.arrange(v, ['units', 'health']), quit: undefined }).shown, ['units', 'health', 'time']);
  assert.deepEqual(H.home({ ...s, home: ['x', 'row', 'row'] }).shown, ['row']); assert.deepEqual(H.home(S.upgrade(JSON.parse(JSON.stringify(H.arrange(s, []))))).shown, []);
  // the reward comes at the top, also when the others were moved before there was one; an order with it that she chose stays
  const gift = x => ({ ...x, rewards: [{ id: 'a', days: 9, text: 'x' }] }), old = o => H.home(gift(H.raise({ ...S.start(0), home: o }))).shown; assert.deepEqual(H.home(gift(H.arrange(S.start(0), ['money', 'row', 'badge']))).shown, ['reward', 'money', 'row', 'badge']);
  assert.deepEqual(old(['money', 'row', 'health', 'reward', 'units']), ['reward', 'money', 'row', 'health']); assert.deepEqual(old(['row', 'reward', 'health']), ['row', 'reward', 'health']); const last = H.arrange(gift(S.start(0)), ['row', 'reward']); assert.equal(H.raise(last), last);
});
test('rewards: hidden until the days are there, and sent as letters', async () => {
  const R = await import('../src/engine/rewards.ts'), H = await import('../src/engine/home.ts'), now = t(2026, 12, 20, 15), q = S.start(t(2026, 12, 1, 9)), m = R.reward(20, '  en  härlig massage 💆 & bad | 100% ');
  assert.equal(m.text, 'en härlig massage 💆 & bad | 100%'); const text = R.toCode(m); assert.ok(!/massage/.test(text)); assert.deepEqual(R.fromMessage(text), [m]); assert.deepEqual(R.fromMessage(text + ' ' + text), [m, m]);
  assert.deepEqual(R.fromMessage(text.replace(/qp1(.)/, (_, c) => 'qp1' + (c === 'a' ? 'b' : 'a'))), []); assert.deepEqual(R.fromMessage('hello qp1abc.'), []); assert.equal(R.reward(5, '  '), null);
  for (let i = 1; i < 400; i++) { const r = R.reward(i, 'x'.repeat(i % 120 + 1) + 'åäö€'[i % 4], i % 3 === 0); assert.deepEqual(R.fromMessage(R.toCode(r)), [r]); }
  let s = R.add(q, m, now); assert.equal(R.add(s, m, now), s); assert.equal(R.countdown(s, m, now), 'Reward today'); assert.deepEqual(R.due(s, now), []); assert.equal(R.countdown(s, m, t(2026, 12, 10, 15)), 'Reward in 11 days'); assert.equal(R.countdown(S.mark(s, '2026-12-19'), m, t(2026, 12, 19, 15)), 'Reward tomorrow'); assert.equal(R.countdown(s, m, t(2026, 11, 29, 15)), 'Reward in 22 days');
  const on = S.mark(s, '2026-12-20'); assert.deepEqual(R.due(on, now), [m]); assert.deepEqual(R.due(s, t(2026, 12, 21, 0, 1)), [m]); const got = R.receive(on, m.id, now); assert.deepEqual(R.due(got, now), []); assert.deepEqual(R.opened(S.again(got, now), now), [{ day: '2026-12-20', at: 20, text: m.text, name: '20\u00a0days' }]); assert.deepEqual(R.waiting(S.again(got, now)), []); assert.deepEqual(R.due(S.again(on, now), now), []);
  assert.deepEqual(H.home(s).shown, ['money', 'reward', 'health', 'badge', 'row']); assert.deepEqual(H.home(R.add({ ...q, home: ['row'] }, m, now)).shown, ['reward', 'row']); assert.deepEqual(H.home(R.remove(s, m.id)).shown, ['money', 'health', 'badge', 'row']);
});
test('rewards: repeating ones, changes, and from beta to the real save', async () => {
  const R = await import('../src/engine/rewards.ts'), q = S.start(t(2026, 12, 1)), at = (d, h = 12) => t(2026, 12, 1 + d, h), e = R.reward(7, 'Cinema', true), next = (s, r = s.rewards[0]) => R.nextAt(s, r);
  let s = R.add(q, e, at(0)); assert.equal(next(s), 7); assert.deepEqual(R.due(s, at(6)), []); assert.equal(R.due(s, at(7)).length, 1); s = R.receive(s, e.id, at(7)); assert.equal(next(s), 14); assert.deepEqual(R.due(s, at(13)), []);
  s = R.receive(s, e.id, at(30)); assert.equal(next(s), 35); assert.deepEqual(R.opened(s, at(31)).map(o => o.at), [28, 7]); // away for weeks: one, not three
  const late = R.add(q, e, at(15)); assert.equal(next(late), 21); assert.deepEqual(R.due(late, at(15)), []); const moved = S.quitAt(late, t(2026, 12, 2)); assert.equal(next(moved), 21);
  const again = S.again(s, at(31)); assert.equal(next(again), 7); assert.equal(next(S.undo(again)), 35);
  const one = R.reward(20, 'Dinner'), real = R.receive(R.add(R.add(q, e, at(0)), one, at(0)), e.id, at(7)), tested = R.receive(R.add({ ...real, beta: true }, R.reward(9, 'Book'), at(10)), one.id, at(10)), out = R.publish(real, tested.rewards, at(10));
  assert.equal(out.beta, undefined); assert.deepEqual(out.rewards.map(r => [r.text, r.log?.length ?? 0]), [['Cinema', 1], ['Dinner', 0], ['Book', 0]]); assert.deepEqual(R.publish(real, R.remove(tested, one.id).rewards, at(10)).rewards.map(r => r.text), ['Cinema', 'Book']);
  assert.deepEqual(R.drafts(real, [R.reward(9, 'Book')], at(10)).map(r => r.text), ['Book', 'Cinema', 'Dinner']); assert.deepEqual(R.drafts(q, [], at(0)), []);
});
test('rewards: with a badge', async () => {
  const R = await import('../src/engine/rewards.ts'), B = await import('../src/engine/badges.ts'), q = S.start(t(2026, 12, 1)), at = (d, h = 12) => t(2026, 12, 1 + d, h), w = R.withBadge('time-1-week', 'Massage'), say = (s, r, now) => R.countdown(s, r, now);
  assert.deepEqual(R.fromMessage(R.toCode(w)), [w]); let s = R.add(q, w, at(2)); assert.equal(say(s, w, at(2)), 'Reward in 5 days'); assert.equal(say(S.mark(s, '2026-12-03'), w, at(2)), 'Reward in 4 days'); assert.equal(say(s, w, at(6)), 'Reward today'); assert.deepEqual(R.due(s, at(6)), []); assert.equal(say(s, w, t(2026, 11, 29, 9)), 'Reward in 9 days');
  const on = S.mark(s, '2026-12-07'); assert.deepEqual(R.due(on, at(6)), [w]); const got = R.receive(on, w.id, at(6)); assert.deepEqual(R.due(got, at(6)), []); assert.equal(R.opened(got, at(6))[0].name, '1 week'); const full = S.setHabit({ ...got, quit: 'vape' }, { perDay: 1, packPrice: 50, perPack: 1, vape: 'pod' }, 0), called = id => B.fullName(B.badges(full, at(6)).find(b => b.id === id)).replace(/\u00a0/g, ' '); assert.deepEqual(['time-3-day', 'row-3', 'money-1', 'vapes-2'].map(called), ['3 days', '3 days in a row', '100 kr saved', '3 pods not used']);
  const other = R.withBadge('time-1-week', 'Flowers'); assert.deepEqual(R.add(s, other, at(2)).rewards.map(r => r.text), ['Flowers']); assert.deepEqual(R.add(got, other, at(7)).rewards.map(r => r.text), ['Massage', 'Flowers']);
  const cash = R.withBadge('money-3', 'Cinema'), rich = R.add(S.setHabit(s, { perDay: 20, packPrice: 50, perPack: 20 }, 0), cash, at(2)); assert.equal(say(rich, cash, at(2, 0)), 'Reward in about 18 days'); assert.deepEqual(R.inTurn(rich, at(2)).map(r => r.text), ['Massage', 'Cinema']); assert.equal(say(R.add(q, cash, at(2)), cash, at(2)), 'Reward waiting');
  const calm = R.withBadge('body-withdrawal', 'x'); assert.equal(say(R.add(q, calm, at(2)), calm, at(2)), 'Reward in 26 days'); for (const b of B.badges(rich, at(40))) assert.equal(b.ahead > 0, !b.on, b.id);
});
test('rewards: the same on every phone', async () => {
  const R = await import('../src/engine/rewards.ts'), at = (d, h = 12) => t(2026, 12, 1 + d, h), w = R.withBadge('time-1-week', 'Massage'), m = R.withBadge('time-1-month', 'Spa'), own = R.reward(50, 'Own'), q = { ...R.add(S.start(t(2026, 12, 1)), own, at(1)), home: ['row'] }, names = s => s.rewards.map(r => r.text);
  const a = R.sync(q, [w, m], at(2)); assert.deepEqual(names(a), ['Massage', 'Spa', 'Own']); assert.ok(a.home.includes('reward')); assert.equal(R.sync(a, [w, m], at(3)), a); assert.deepEqual(names(R.sync(a, [m], at(3))), ['Spa', 'Own']);
  const got = R.receive(S.mark(a, '2026-12-07'), w.id, at(6)); assert.equal(R.sync(got, [w, m], at(6)), got); assert.deepEqual(names(R.sync(got, [], at(6))), ['Massage', 'Own']); // what she has got stays
  const old = R.add(S.start(t(2026, 12, 1)), R.withBadge('time-1-week', 'Old'), at(1)); assert.deepEqual(names(R.sync(old, [w], at(2))), ['Massage']); assert.equal(R.sync(S.start(1), [], at(1)).rewards, undefined);
});
