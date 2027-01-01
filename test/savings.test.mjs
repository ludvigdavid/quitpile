import assert from 'node:assert/strict';
import test from 'node:test';
import * as S from '../src/engine/savings.ts';
import { CAP, compose, count, worth } from '../src/engine/pile.ts';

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
test('the pile is worth what was saved, and never more than the cap', () => {
  for (let n = 0; n < 200000; n += n < 3000 ? 1 : 137) { const p = compose(n); assert.ok(count(p) <= CAP, `${n}: ${count(p)}`); assert.ok(Object.values(p).every(x => x >= 0)); if (n < 50000) assert.equal(worth(p), n, String(n)); }
});
