import { useState } from 'react';
import { Image, TextInput, View } from 'react-native';
import { addDays, costPerDay, daysToGoal, habitOn, money, notSmoked, readNumber, saved, type Goal, type Save } from '../engine/savings';
import { WORTH, type Kind } from '../engine/pile';
import { shortDate } from '../ui/Month';
import { AmountInput, Bar, Button, Card, Digits, Link, noOutline, Page, Sheet, T } from '../ui/parts';
import { C, F } from '../ui/theme';

const MONEY: [Kind, string, number, number, ReturnType<typeof require>][] = [
  ['coin', 'Coin', 36, 36, require('../../assets/money/coin.png')], ['bill', 'Bills', 50, 28, require('../../assets/money/bill.png')],
  ['bag', 'Bag', 42, 44, require('../../assets/money/bag.png')], ['bar', 'Gold bar', 52, 23, require('../../assets/money/bar.png')],
];
export const Savings = ({ save, today, setGoal }: { save: Save; today: string; setGoal: (g: Goal | null) => void }) => {
  const total = saved(save, today), h = habitOn(save, today), day = costPerDay(h), cur = save.currency, left = daysToGoal(save, today);
  const [edit, setEdit] = useState(false), [name, setName] = useState(''), [text, setText] = useState('');
  const amount = readNumber(text), goal = save.goal, n = notSmoked(save, today);
  const open = () => { setName(goal?.name ?? ''); setText(goal ? String(goal.amount) : ''); setEdit(true); };
  return (
    <Page title="Savings">
      <Card style={{ alignItems: 'flex-start', gap: 2 }}>
        <T size={16} color={C.soft}>Saved so far</T><Digits text={money(total, cur)} size={44} />
        <T size={16} color={C.soft}>{money(n, '').trim()} {n === 1 ? 'cigarette' : 'cigarettes'} not smoked</T>
      </Card>
      {goal ? (
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}><T size={19} w="heavy" style={{ flexShrink: 1 }}>{goal.name || 'My goal'}</T><T size={16} w="bold" color={C.soft}>{money(goal.amount, cur)}</T></View>
          <Bar part={total / goal.amount} />
          <T size={16} color={C.soft}>{left === 0 ? 'You have reached it.' : `${money(goal.amount - total, cur)} to go${left ? `. Smoke-free every day, you are there on ${shortDate(addDays(today, left))}.` : '.'}`}</T>
          <Link text="Change goal" onPress={open} />
        </Card>
      ) : <Button quiet text="Set a savings goal" onPress={open} id="goal" />}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {[['In a month', 30], ['In a year', 365]].map(([t, d]) => <Card key={t} style={{ flex: 1, gap: 2 }}><T size={15} color={C.soft}>{t}</T><T size={24} w="heavy">+{money(day * (d as number), cur)}</T></Card>)}
      </View>
      <T size={15} color={C.soft} center>{h.perDay} a day at {money(h.packPrice, cur)} a pack is {money(day, cur)} a day.</T>
      <Card style={{ gap: 10 }}>
        <T size={19} w="heavy">What the pile is made of</T>
        {MONEY.map(([k, t, w, hh, src]) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 46 }}>
            <View style={{ width: 54, alignItems: 'center' }}><Image source={src} style={{ width: w, height: hh }} /></View>
            <T size={16} w="bold" style={{ flex: 1 }}>{t}</T><T size={16} color={C.soft}>{money(WORTH[k], '').trim()} {WORTH[k] === 1 ? 'cigarette' : 'cigarettes'}</T>
          </View>
        ))}
      </Card>
      <Sheet open={edit} onClose={() => setEdit(false)} title="Savings goal">
        <TextInput testID="goalName" value={name} onChangeText={setName} placeholder="What for? A trip, a bike…" placeholderTextColor={C.soft} maxLength={30} style={{ fontFamily: F.bold, fontSize: 19, color: C.ink, backgroundColor: C.card, borderRadius: 20, padding: 18, textAlign: 'center', ...noOutline }} />
        <AmountInput text={text} onText={setText} currency={cur} id="goalAmount" />
        <Button text="Save" disabled={!amount} id="save" onPress={() => { setGoal({ name: name.trim(), amount: amount! }); setEdit(false); }} />
        {goal ? <Link text="Remove goal" onPress={() => { setGoal(null); setEdit(false); }} /> : null}
      </Sheet>
    </Page>
  );
};
