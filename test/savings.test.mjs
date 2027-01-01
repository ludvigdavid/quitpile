import assert from 'node:assert/strict';
import test from 'node:test';
import * as S from '../src/engine/savings.ts';
import { heap, layout, visible } from '../src/engine/pile.ts';

const T = '2027-03-10';
const fresh = (quitDate = T, x = {}) => S.start({ quitDate, perDay: 15, packPrice: 80, perPack: 20, currency: 'kr', goal: null, ...x }, T);

test('a day is worth cigarettes times the price of one', () => {
  const s = S.setDay(fresh(), T, 'free');
  assert.equal(S.saved(s, T), 60); assert.equal(S.notSmoked(s, T), 15); assert.equal(S.saved(fresh(), T), 0);
});
test('a quit date in the past counts up to yesterday, across month ends and summer time', () => {
  const s = fresh('2027-02-26'); assert.equal(S.freeDays(s, T).length, 12); assert.equal(S.streak(s, T), 12);
  assert.equal(S.addDays('2027-03-27', 2), '2027-03-29'); assert.equal(S.daysBetween('2027-03-27', '2027-03-29'), 2); assert.equal(S.addDays('2028-02-28', 1), '2028-02-29');
});
test('a slip resets the streak but keeps the money', () => {
  const s = fresh('2027-02-28'), before = S.saved(s, T), slip = S.setDay(s, T, 'slip');
  assert.equal(S.streak(slip, T), 0); assert.equal(S.saved(slip, T), before); assert.equal(S.bestStreak(slip, T), 10);
  assert.equal(S.streak(S.setDay(slip, '2027-03-11', 'free'), '2027-03-11'), 1);
});
test('unanswered days are asked about and do not break the streak', () => {
  const s = S.setDay(fresh('2027-03-01'), '2027-03-09', null);
  assert.deepEqual(S.unanswered(s, T), ['2027-03-09']); assert.equal(S.streak(s, T), 8);
  assert.equal(S.streak(S.setDay(s, '2027-03-09', 'slip'), T), 0); assert.deepEqual(S.unanswered(fresh(), T), []);
});
test('a new price counts from today only', () => {
  let s = fresh('2027-03-08'); assert.equal(S.saved(s, T), 120);
  s = S.changeHabit(s, T, { packPrice: 100 }); assert.equal(S.saved(s, T), 120);
  s = S.setDay(s, T, 'free'); assert.equal(S.saved(s, T), 195);
  s = S.changeHabit(s, T, { packPrice: 40 }); assert.equal(s.habits.length, 2); assert.equal(S.saved(s, T), 150);
  assert.equal(S.habitOn(S.setDay(s, '2027-03-09', 'slip'), '2027-03-09').packPrice, 80);
});
test('a changed price before a later quit date replaces the first one', () => {
  const s = S.changeHabit(fresh('2027-03-20'), T, { perDay: 10 }); assert.equal(s.habits.length, 1); assert.equal(S.habitOn(s, '2027-03-20').perDay, 10);
  assert.equal(S.saved(s, T), 0); assert.equal(S.streak(s, T), 0);
});
test('a later quit date leaves out the days before it, and an earlier one brings them back', () => {
  const s = fresh('2027-03-01'), later = { ...s, quitDate: '2027-03-06' };
  assert.equal(S.saved(later, T), 240); assert.equal(S.saved({ ...later, quitDate: '2027-03-01' }, T), 540);
});
test('goal', () => {
  const s = fresh('2027-03-08', { goal: { name: '', amount: 300 } }); assert.equal(S.daysToGoal(s, T), 3);
  assert.equal(S.daysToGoal({ ...s, goal: { name: '', amount: 120 } }, T), 0); assert.equal(S.daysToGoal(fresh(), T), null);
});
test('reminders skip answered days, passed times and days before quitting', () => {
  const s = S.setDay(fresh(), T, 'free'), at = (h) => new Date(2027, 2, 10, h);
  assert.equal(S.reminderTimes(fresh(), T, at(9)).length, 30); assert.equal(S.reminderTimes(fresh(), T, at(21)).length, 29);
  assert.equal(S.reminderTimes(s, T, at(9))[0].getDate(), 11); assert.equal(S.reminderTimes(fresh('2027-03-12'), T, at(9))[0].getDate(), 12);
});
test('money and typed numbers', () => {
  assert.equal(S.money(1234567, 'kr'), '1\u00A0234\u00A0567\u00A0kr'); assert.equal(S.money(4.5, '€'), '€4.50'); assert.equal(S.money(12, '$'), '$12');
  assert.equal(S.readNumber('74,90'), 74.9); assert.equal(S.readNumber('1 200'), 1200); assert.equal(S.readNumber('abc'), null); assert.equal(S.readNumber('1.2.3'), null); assert.equal(S.readNumber(''), null);
});
test('a stored save opens, rubbish does not', () => {
  const s = fresh(); assert.deepEqual(S.upgrade(JSON.parse(JSON.stringify(s))), s); assert.equal(S.upgrade({ v: 9 }), null); assert.equal(S.upgrade(null), null);
});
test('a coin is one whole krona', () => {
  const s = fresh('2027-03-08', { packPrice: 75 }); assert.equal(S.saved(s, T), 112.5); assert.equal(S.coinsSaved(s, T), 113);
  assert.equal(S.saved({ ...s, beta: { coins: 5000, limit: 150, meter: true } }, T), 112.5);
});
test('every coin is drawn up to 600, then the heap keeps growing', () => {
  for (const n of [0, 1, 56, 150, 151, 600]) { const l = layout(n, 150, 390, 220); assert.equal(l.moving + l.still, n); }
  let last = 0; for (let n = 1; n < 3e6; n = Math.ceil(n * 1.3)) { const v = visible(n); assert.ok(v >= last && v <= n && v <= 1100); last = v; }
  for (const n of [1, 7, 450, 1350]) for (const r of [6, 9, 15]) { const h = heap(n, r, 390); assert.equal(h.coins.length, n); assert.ok(h.coins.every(c => c.x > 0 && c.x < 390 && c.y > 0)); }
});
