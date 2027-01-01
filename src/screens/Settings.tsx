import { useState, type ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { version } from '../../package.json';
import { addDays, changeHabit, CURRENCIES, habitOn, money, readNumber, type Beta, type Save } from '../engine/savings';
import { MOVING } from '../engine/pile';
import { FEEL_NAMES, STANDARD } from '../pile/feels';
import { feel } from '../native/feel';
import { askForReminders, remindersWork } from '../native/reminders';
import { longDate, Month, shortDate } from '../ui/Month';
import { AmountInput, Button, Card, Chips, Link, Page, Sheet, Stepper, T } from '../ui/parts';
import { C } from '../ui/theme';

type Open = 'feel' | 'limit' | 'perDay' | 'price' | 'perPack' | 'currency' | 'quit' | 'time' | 'reset' | null;
const TITLES = { feel: 'How the coins feel', limit: 'Coins that move at once', perDay: 'Cigarettes a day', price: 'Price of a pack', perPack: 'Cigarettes in a pack', currency: 'Currency', quit: 'Quit date', time: 'Reminder time', reset: 'Start over?' };
const LIMITS = ['50', '100', '150', '250', '400', '600', '1000'];
const two = (n: number) => String(n).padStart(2, '0');

export const Settings = ({ save, today, update, reset }: { save: Save; today: string; update: (f: (s: Save) => Save) => void; reset: () => void }) => {
  const h = habitOn(save, today), { hour, minute } = save.reminder;
  const [open, setOpen] = useState<Open>(null), [kind, setKind] = useState<Exclude<Open, null>>('perDay');
  const [n, setN] = useState(0), [text, setText] = useState(''), [time, setTime] = useState([hour, minute]), [date, setDate] = useState(save.quitDate), [note, setNote] = useState('');
  const show = (k: Exclude<Open, null>) => { setN(k === 'perPack' ? h.perPack : h.perDay); setText(String(h.packPrice)); setTime([hour, minute]); setDate(save.quitDate); setKind(k); setOpen(k); };
  const done = (f: (s: Save) => Save) => { feel.tap(save); update(f); setOpen(null); };
  const price = readNumber(text);
  const remind = async (on: boolean) => {
    if (on && !(await askForReminders())) { setNote('Turn on notifications for Quitpile in the iPhone settings first.'); return; }
    setNote(''); update(s => ({ ...s, reminder: { ...s.reminder, on } }));
  };
  const beta = save.beta, set = (b: Partial<Beta>) => update(s => (s.beta ? { ...s, beta: { ...s.beta, ...b } } : s));
  const fromToday = <T size={15} color={C.soft} center>Counts from today. What you have already saved stays the same.</T>;
  return (
    <Page title="Settings">
      <Group title="Habits">
        <Row text="Cigarettes a day" value={String(h.perDay)} onPress={() => show('perDay')} />
        <Row text="Price of a pack" value={money(h.packPrice, save.currency)} onPress={() => show('price')} />
        <Row text="Cigarettes in a pack" value={String(h.perPack)} onPress={() => show('perPack')} />
        <Row text="Currency" value={save.currency} onPress={() => show('currency')} />
        <Row text="Quit date" value={shortDate(save.quitDate)} onPress={() => show('quit')} last />
      </Group>
      <Group title="Daily reminder">
        {remindersWork ? <><Toggle text="Remind me" on={save.reminder.on} onChange={remind} /><Row text="Time" value={`${two(hour)}:${two(minute)}`} onPress={() => show('time')} last /></>
          : <T size={16} color={C.soft} style={{ paddingVertical: 14 }}>Reminders will come with the iPhone app. They don't work on the web.</T>}
      </Group>
      {note ? <T size={15} color={C.berry} center>{note}</T> : null}
      <Group title="Feel">
        <Toggle text="Sound" on={save.sound} onChange={sound => update(s => ({ ...s, sound }))} />
        <Toggle text="Haptics" on={save.haptics} onChange={haptics => update(s => ({ ...s, haptics }))} last />
      </Group>
      <Group title="Testing">
        <Toggle text="Beta tester" on={!!beta} onChange={on => update(s => ({ ...s, beta: on ? { coins: 0, limit: MOVING, meter: true } : undefined }))} last={!beta} />
        {beta ? <>
          <Row text="Feel" value={beta.feel ?? STANDARD} onPress={() => show('feel')} />
          <Row text="Coins that move" value={String(beta.limit)} onPress={() => show('limit')} />
          <Toggle text="Show frame rate" on={beta.meter} onChange={meter => set({ meter })} />
          <Row text="Test coins" value={beta.coins ? `Remove ${money(beta.coins, '').trim()}` : 'None'} onPress={() => set({ coins: 0 })} last />
        </> : null}
      </Group>
      {beta ? <T size={15} color={C.soft} center>Add test coins with the buttons on Home. They never count as savings, and turning this off removes them.</T> : null}
      <Button quiet text="Start over" onPress={() => show('reset')} id="reset" />
      <T size={14} color={C.soft} center>Quitpile {version}. Everything is stored on this phone only.</T>

      <Sheet open={!!open} onClose={() => setOpen(null)} title={TITLES[kind]}>
        {kind === 'perDay' || kind === 'perPack' ? <><Stepper value={n} onChange={setN} max={100} id="n" />{fromToday}<Button text="Save" id="save" onPress={() => done(s => changeHabit(s, today, { [kind]: n }))} /></> : null}
        {kind === 'price' ? <><AmountInput text={text} onText={setText} currency={save.currency} id="amount" />{fromToday}<Button text="Save" id="save" disabled={!price} onPress={() => done(s => changeHabit(s, today, { packPrice: price! }))} /></> : null}
        {kind === 'feel' ? <><Chips items={FEEL_NAMES} value={beta?.feel ?? STANDARD} onPick={v => { set({ feel: v }); setOpen(null); }} /><T size={15} color={C.soft} center>Heavy drops fast and settles at once. Bouncy jumps more. Calm falls slower.</T></> : null}
        {kind === 'limit' ? <><Chips items={LIMITS} value={String(beta?.limit)} onPick={v => { set({ limit: Number(v) }); setOpen(null); }} /><T size={15} color={C.soft} center>{MOVING} is the standard. Older coins lie still underneath.</T></> : null}
        {kind === 'currency' ? <><Chips items={CURRENCIES} value={save.currency} onPick={currency => done(s => ({ ...s, currency }))} /><T size={15} color={C.soft} center>Only the sign changes. Amounts are not converted.</T></> : null}
        {kind === 'quit' ? <><Card style={{ padding: 12 }}><Month at={date} min="2000-01-01" max={addDays(today, 60)} onDay={setDate} cell={d => (d === date ? { bg: C.berry, color: '#fff', label: 'chosen' } : { color: C.ink })} /></Card><T size={15} color={C.soft} center>{longDate(date)}. Days before it don't count.</T><Button text="Save" id="save" onPress={() => done(s => ({ ...s, quitDate: date }))} /></> : null}
        {kind === 'time' ? <><Stepper value={time[0]} min={0} max={23} onChange={x => setTime([x, time[1]])} show={x => two(x)} /><Stepper value={time[1] / 5} min={0} max={11} onChange={x => setTime([time[0], x * 5])} show={x => two(x * 5)} /><Button text="Save" id="save" onPress={() => done(s => ({ ...s, reminder: { ...s.reminder, hour: time[0], minute: time[1] } }))} /></> : null}
        {kind === 'reset' ? <><T size={16} color={C.soft}>This deletes your days, your savings and your pile from this phone. It can't be undone.</T><Button text="Delete everything" id="reset-yes" onPress={() => { setOpen(null); reset(); }} /><Link text="Keep my pile" onPress={() => setOpen(null)} /></> : null}
      </Sheet>
    </Page>
  );
};
const Group = ({ title, children }: { title: string; children: ReactNode }) => <View style={{ gap: 8 }}><T size={16} w="heavy" color={C.soft} style={{ marginLeft: 6 }}>{title}</T><Card style={{ paddingVertical: 4, gap: 0 }}>{children}</Card></View>;
const line = (last?: boolean) => ({ flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, minHeight: 54, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line });
const Row = ({ text, value, onPress, last }: { text: string; value: string; onPress: () => void; last?: boolean }) => <Pressable onPress={onPress} accessibilityRole="button" style={line(last)}><T size={17}>{text}</T><T size={17} w="heavy" color={C.berry}>{value}</T></Pressable>;
const Toggle = ({ text, on, onChange, last }: { text: string; on: boolean; onChange: (v: boolean) => void; last?: boolean }) => <View style={line(last)}><T size={17}>{text}</T><Switch value={on} onValueChange={onChange} accessibilityLabel={text} trackColor={{ true: C.berry, false: C.rose }} thumbColor="#fff" {...({ activeThumbColor: '#fff' } as object)} /></View>;
