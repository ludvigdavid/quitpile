import { useState } from 'react';
import { Image, TextInput, useWindowDimensions, View } from 'react-native';
import { addDays, costPerDay, daysToGoal, habitOn, money, notSmoked, readNumber, saved, streak, type Goal, type Save } from '../engine/savings';
import { shortDate } from '../ui/Month';
import { AmountInput, Bar, Button, Card, Digits, Link, noOutline, Page, Sheet, T } from '../ui/parts';
import { C, F } from '../ui/theme';

export const Savings = ({ save, today, setGoal }: { save: Save; today: string; setGoal: (g: Goal | null) => void }) => {
  const total = saved(save, today), h = habitOn(save, today), day = costPerDay(h), cur = save.currency, left = daysToGoal(save, today);
  const [edit, setEdit] = useState(false), [name, setName] = useState(''), [text, setText] = useState('');
  const amount = readNumber(text), goal = save.goal, n = notSmoked(save, today);
  const row = streak(save, today), { width } = useWindowDimensions(), size = Math.min(42, (Math.min(480, width) - 190) / (money(total, cur).length * 0.58));
  const open = () => { setName(goal?.name ?? ''); setText(goal ? String(goal.amount) : ''); setEdit(true); };
  return (
    <Page title="Savings">
      <Card style={{ gap: 2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View><Digits text={money(total, cur)} size={size} /><T size={15} color={C.soft}>saved</T></View>
          <View style={{ alignItems: 'flex-end' }}><Digits text={String(row)} size={size} color={C.berry} /><T size={15} color={C.soft}>{row === 1 ? 'day' : 'days'} in a row</T></View>
        </View>
        <T size={16} color={C.soft} style={{ marginTop: 8 }}>{money(n, '').trim()} {n === 1 ? 'cigarette' : 'cigarettes'} not smoked</T>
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
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Image source={require('../../assets/money/coin.png')} style={{ width: 40, height: 40 }} />
        <T size={16} style={{ flex: 1 }}>Every coin in your piggy bank is {money(1, cur)} you have saved.</T>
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
