import { useState } from 'react';
import { View } from 'react-native';
import { CURRENCIES, habitNow, readNumber, setHabit, type Save } from '../engine/time';
import { AmountInput, Chips, Stepper } from './inputs';
import { Button, T } from './parts';
import { C } from './theme';

/** What she used to smoke. Only the numbers at the bottom need it. */
export const Habits = ({ save, put }: { save: Save; put: (s: Save) => void }) => {
  const h = habitNow(save), [perDay, setPerDay] = useState(h?.perDay ?? 15), [perPack, setPerPack] = useState(h?.perPack ?? 20), [price, setPrice] = useState(h ? String(h.packPrice) : ''), [currency, setCurrency] = useState(save.currency), packPrice = readNumber(price);
  const same = h && h.perDay === perDay && h.perPack === perPack && h.packPrice === packPrice, ask = (text: string) => <T size={17} w="heavy" center>{text}</T>;
  return <>
    <View style={{ gap: 6 }}>{ask('Cigarettes a day')}<Stepper id="perDay" value={perDay} max={100} onChange={setPerDay} /></View>
    <View style={{ gap: 6 }}>{ask('Price of a pack')}<AmountInput id="price" text={price} onText={setPrice} currency={currency} /></View>
    <Chips items={CURRENCIES} value={currency as 'kr'} onPick={setCurrency} />
    <View style={{ gap: 6 }}>{ask('Cigarettes in a pack')}<Stepper id="perPack" value={perPack} max={100} onChange={setPerPack} /></View>
    {h ? <T size={15} color={C.soft} center>Counts from now. What you have already saved stays the same.</T> : null}
    <Button id="save" text="Save" disabled={!packPrice} onPress={() => { const s = { ...save, currency }; put(same ? s : setHabit(s, { perDay, perPack, packPrice: packPrice! }, Date.now())); }} />
  </>;
};
