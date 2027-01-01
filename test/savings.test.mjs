import assert from 'node:assert/strict';
import test from 'node:test';
import * as S from '../src/engine/savings.ts';
import { schedule } from '../src/bank/flow.ts';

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
test('an empty day ends the streak but keeps the money, and filling it in restores both', () => {
  const s = fresh('2027-02-28'), gap = S.setDay(s, '2027-03-07', null);
  assert.equal(S.streak(s, T), 10); assert.equal(S.streak(gap, T), 2); assert.equal(S.saved(gap, T), S.saved(s, T) - 60); assert.equal(S.bestStreak(gap, T), 7);
  assert.equal(S.streak(S.setDay(gap, '2027-03-07', 'free'), T), 10);
});
test('today does not count against the streak before it is over', () => {
  const s = fresh('2027-03-01'); assert.equal(S.streak(s, T), 9); assert.equal(S.streak(S.setDay(s, T, 'free'), T), 10);
  assert.equal(S.streak(s, '2027-03-11'), 0); assert.equal(S.streak(fresh(), T), 0);
});
test('slips in older saves become empty days', () => {
  const s = fresh('2027-03-07'), old = { ...s, days: { ...s.days, '2027-03-08': 'slip' } };
  assert.deepEqual(Object.keys(S.upgrade(old).days), ['2027-03-07', '2027-03-09']); assert.equal(S.streak(S.upgrade(old), T), 1);
});
test('a new price counts from today only', () => {
  let s = fresh('2027-03-08'); assert.equal(S.saved(s, T), 120);
  s = S.changeHabit(s, T, { packPrice: 100 }); assert.equal(S.saved(s, T), 120);
  s = S.setDay(s, T, 'free'); assert.equal(S.saved(s, T), 195);
  s = S.changeHabit(s, T, { packPrice: 40 }); assert.equal(s.habits.length, 2); assert.equal(S.saved(s, T), 150);
  assert.equal(S.habitOn(S.setDay(s, '2027-03-09', null), '2027-03-09').packPrice, 80);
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
test('the total goes up by one for each coin and ends on the exact sum', () => {
  const kr = S.coinSteps(281.25, 337.5, 'kr'); assert.equal(kr.length, 57); assert.deepEqual(kr.slice(0, 2), [282, 283]); assert.equal(kr[55], 337); assert.equal(kr[56], 337.5);
  assert.deepEqual(S.coinSteps(10.25, 14, '€'), [11.25, 12.25, 13.25, 14]); assert.deepEqual(S.coinSteps(0, 0.3, 'kr'), [0.3]);
  const many = S.coinSteps(0, 39262.5, 'kr'); assert.equal(many.length, 90); assert.equal(many[89], 39262.5); assert.ok(many.every((v, i) => !i || v > many[i - 1]));
  const s = S.upgrade({ ...fresh('2027-03-08', { packPrice: 75 }), beta: { coins: 5000, back: 'Silk' } }); assert.equal(S.saved(s, T), 112.5); assert.ok(!('beta' in s)); // test coins are gone
});
test('coins come faster and faster, the last one alone, within seconds', () => {
  for (const n of [1, 2, 3, 56, 90]) { const t = schedule(n); assert.equal(t.length, n); assert.ok(t.every((v, i) => !i || v > t[i - 1])); assert.ok(t[n - 1] < 5600, String(t[n - 1])); }
});
