import { useState } from 'react';
import { View } from 'react-native';
import { CURRENCIES, habitNow, readNumber, setHabit, type Habit, type Save, type Vape } from '../engine/time';
import { THINGS } from '../engine/words';
import { AmountInput, Chips, Stepper } from './inputs';
import { Button, T } from './parts';
import { C } from './theme';

const KINDS = ['Cigarettes', 'Vaping'] as const, VAPES: [Vape, string][] = [['disposable', 'Disposables'], ['pod', 'Pods'], ['bottle', 'E-liquid']], FROM = ['From now', 'From the start'] as const;
/** What she used to smoke or vape, and what it cost. */
export const Habits = ({ save, put, choose }: { save: Save; put: (s: Save) => void; /** Lets her change between cigarettes and vaping. */ choose?: boolean }) => {
  const h = habitNow(save), old = h?.vape ? undefined : h, oldVape = h?.vape ? h : undefined, [quit, setQuit] = useState(save.quit), vape = quit === 'vape', was = vape ? oldVape : old;
  const [perDay, setPerDay] = useState(old?.perDay ?? 15), [perPack, setPerPack] = useState(old?.perPack ?? 20), [price, setPrice] = useState(old ? String(old.packPrice) : ''), [currency, setCurrency] = useState(save.currency);
  const [thing, setThing] = useState<Vape>(oldVape?.vape ?? 'disposable'), [lasts, setLasts] = useState(oldVape ? Math.round(1 / oldVape.perDay) : 7), [cost, setCost] = useState(oldVape ? String(oldVape.packPrice) : ''), [from, setFrom] = useState<(typeof FROM)[number]>('From now');
  const text = vape ? cost : price, packPrice = readNumber(text), next: Omit<Habit, 'from'> | null = !packPrice ? null : vape ? { perDay: 1 / lasts, packPrice, perPack: 1, vape: thing } : { perDay, perPack, packPrice };
  const same = !!was && !!next && was.perDay === next.perDay && was.perPack === next.perPack && was.packPrice === next.packPrice && was.vape === next.vape, ask = (t: string) => <T size={17} w="heavy" center>{t}</T>, one = vape ? `a ${THINGS[thing][0]}` : 'a pack';
  // Another kind has other badges, and those she gets by changing are no news
  const keep = () => { const { quit: _, ...rest } = save, s: Save = { ...rest, currency, ...(vape ? { quit: 'vape' as const } : {}), ...(quit === save.quit ? {} : { seen: undefined }) }, all = from === 'From the start'; put(!next || (same && !all) ? s : setHabit(s, next, Date.now(), all)); };
  return <>
    {choose ? <Chips items={KINDS} value={vape ? 'Vaping' : 'Cigarettes'} onPick={k => setQuit(k === 'Vaping' ? 'vape' : undefined)} /> : null}
    {vape ? <Chips items={VAPES.map(v => v[1])} value={VAPES.find(v => v[0] === thing)![1]} onPick={n => setThing(VAPES.find(v => v[1] === n)![0])} />
      : <View style={{ gap: 6 }}>{ask('Cigarettes a day')}<Stepper id="perDay" value={perDay} max={100} onChange={setPerDay} /></View>}
    <View key={vape ? 'v' : 'c'} style={{ gap: 6 }}>{ask(`Price of ${one}`)}<AmountInput id="price" text={text} onText={vape ? setCost : setPrice} currency={currency} /></View>
    <Chips items={CURRENCIES} value={currency as 'kr'} onPick={setCurrency} />
    {vape ? <View style={{ gap: 6 }}>{ask(`Days ${one} lasts`)}<Stepper id="lasts" value={lasts} max={90} onChange={setLasts} /></View>
      : <View style={{ gap: 6 }}>{ask('Cigarettes in a pack')}<Stepper id="perPack" value={perPack} max={100} onChange={setPerPack} /></View>}
    {h ? <View style={{ gap: 8 }}><Chips items={FROM} value={from} onPick={setFrom} /><T size={15} color={C.soft} center>{from === 'From now' ? 'What you have already saved stays the same.' : 'Everything since you quit is counted again with these numbers.'}</T></View> : null}
    <Button id="save" text="Save" disabled={!next && !(quit !== save.quit && !h)} onPress={keep} />
  </>;
};
