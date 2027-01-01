import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, CURRENCIES, money, readNumber, type Answers } from '../engine/savings';
import { Pile, type PileHandle } from '../pile/Pile';
import { longDate, Month } from '../ui/Month';
import { AmountInput, Button, Chips, Icon, Link, noOutline, s, Stepper, T } from '../ui/parts';
import { C, F } from '../ui/theme';

const Q = [
  ['When did you quit, or when will you?', 'Pick today if you are starting now.'],
  ['How many cigarettes did you smoke a day?', 'A normal day. You can change it later.'],
  ['What does a pack cost?', ''],
  ['How many cigarettes are in a pack?', ''],
  ['Are you saving for something?', 'Skip this if you like.'],
];
export const Wizard = ({ today, width, height, onDone }: { today: string; width: number; height: number; onDone: (a: Answers) => void }) => {
  const inset = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [quitDate, setQuit] = useState(today), [perDay, setDay] = useState(15), [perPack, setPack] = useState(20);
  const [price, setPrice] = useState(''), [currency, setCur] = useState('kr');
  const [goalName, setName] = useState(''), [goalAmount, setAmount] = useState('');
  const packPrice = readNumber(price), amount = readNumber(goalAmount);
  const pile = useRef<PileHandle>(null);
  const day = packPrice ? (perDay * packPrice) / perPack : 0, floor = height - 190 - inset.bottom, coins = Math.max(1, Math.round(day));
  useEffect(() => { if (step === 5) pile.current?.rain(coins, coins, 350); }, [step, coins]);
  const finish = () => onDone({ quitDate, perDay, packPrice: packPrice!, perPack, currency, goal: amount ? { name: goalName.trim(), amount } : null });

  if (step === 5) return (
    <View style={{ flex: 1 }}>
      <View style={{ position: 'absolute', left: width / 2 - width * 0.55, top: floor - width * 0.62, width: width * 1.1, height: width * 1.1, borderRadius: width, backgroundColor: C.blush }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: floor, bottom: 0, backgroundColor: C.card }} />
      <View style={{ paddingTop: inset.top + 70, paddingHorizontal: 30, gap: 8 }}>
        <T size={30} w="heavy" center>{coins} {coins === 1 ? 'coin' : 'coins'} a day</T>
        <T size={17} color={C.soft} center>Each coin is {money(1, currency)} that you don't spend on cigarettes.</T>
      </View>
      <Pile ref={pile} width={width} height={height} floor={floor} top={inset.top + 165} start={0} active sound haptics />
      <View style={{ position: 'absolute', left: 24, right: 24, top: floor + 30 }}>
        <Button text="Start my pile" onPress={finish} id="start" /><Link text="Change my answers" onPress={() => setStep(0)} />
      </View>
    </View>
  );
  const ok = step === 2 ? !!packPrice : step === 4 ? !goalAmount || !!amount : true;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, paddingTop: inset.top + 14, paddingBottom: inset.bottom + 20, paddingHorizontal: 24 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 44 }}>
        <Pressable onPress={() => setStep(step - 1)} disabled={!step} accessibilityRole="button" accessibilityLabel="Back" style={{ width: 44, height: 44, marginLeft: -12, justifyContent: 'center', alignItems: 'center', opacity: step ? 1 : 0 }}><Icon name="left" color={C.berry} width={2.4} /></Pressable>
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 7, marginRight: 32 }}>{Q.map((_, i) => <View key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: i <= step ? C.berry : C.rose }} />)}</View>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={{ marginTop: 22, marginBottom: 18, gap: 8 }}>
        <T size={29} w="heavy">{Q[step][0]}</T>
        {Q[step][1] ? <T size={17} color={C.soft}>{Q[step][1]}</T> : null}
      </View>
      <View style={{ flex: 1, justifyContent: 'center', gap: 22 }}>
        {step === 0 && <View style={[s.card, { padding: 14 }]}><Month at={quitDate} min="2000-01-01" max={addDays(today, 60)} onDay={setQuit} cell={d => d === quitDate ? { bg: C.berry, color: '#fff', label: 'chosen' } : { ring: d === today ? C.rose : undefined, color: C.ink }} /><T center color={C.soft} size={15}>{quitDate === today ? 'Today' : longDate(quitDate)}</T></View>}
        {step === 1 && <Stepper value={perDay} onChange={setDay} max={100} id="perDay" />}
        {step === 2 && <><AmountInput text={price} onText={setPrice} currency={currency} id="price" auto /><Chips items={CURRENCIES} value={currency} onPick={setCur} /></>}
        {step === 3 && <Stepper value={perPack} onChange={setPack} max={100} id="perPack" />}
        {step === 4 && <>
          <TextInput testID="goalName" value={goalName} onChangeText={setName} placeholder="What for? A trip, a bike…" placeholderTextColor={C.soft} maxLength={30} style={{ fontFamily: F.bold, fontSize: 19, color: C.ink, backgroundColor: C.card, borderRadius: 20, padding: 18, textAlign: 'center', ...noOutline }} />
          <AmountInput text={goalAmount} onText={setAmount} currency={currency} id="goalAmount" />
        </>}
      </View>
      </ScrollView>
      <Button text={step === 4 && !goalAmount ? 'Skip' : 'Next'} disabled={!ok} id="next" onPress={() => setStep(step + 1)} />
    </KeyboardAvoidingView>
  );
};
