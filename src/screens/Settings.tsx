import { useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, Switch, View } from 'react-native';
import { version } from '../../package.json';
import { useStill } from '../back/Drifter';
import { addDays, changeHabit, CURRENCIES, habitOn, money, readNumber, type Save } from '../engine/savings';
import { feel } from '../native/feel';
import { askForReminders, remindersWork } from '../native/reminders';
import { longDate, Month, shortDate } from '../ui/Month';
import { AmountInput, Button, Card, Chips, Icon, Link, Page, Sheet, Stepper, T } from '../ui/parts';
import { C } from '../ui/theme';

type Open = 'perDay' | 'price' | 'perPack' | 'currency' | 'quit' | 'time' | 'reset' | null;
const TITLES = { perDay: 'Cigarettes a day', price: 'Price of a pack', perPack: 'Cigarettes in a pack', currency: 'Currency', quit: 'Quit date', time: 'Reminder time', reset: 'Start over?' };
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
  const fromToday = <T size={15} color={C.soft} center>Counts from today. What you have already saved stays the same.</T>;
  return (
    <Page title="Settings">
      <Section id="habits" title="Habits" value={`${h.perDay} a day, ${money(h.packPrice, save.currency)}`}>
        <Row text="Cigarettes a day" value={String(h.perDay)} onPress={() => show('perDay')} />
        <Row text="Price of a pack" value={money(h.packPrice, save.currency)} onPress={() => show('price')} />
        <Row text="Cigarettes in a pack" value={String(h.perPack)} onPress={() => show('perPack')} />
        <Row text="Currency" value={save.currency} onPress={() => show('currency')} />
        <Row text="Quit date" value={shortDate(save.quitDate)} onPress={() => show('quit')} last />
      </Section>
      <Section id="reminder" title="Daily reminder" value={!remindersWork || !save.reminder.on ? 'Off' : `${two(hour)}:${two(minute)}`}>
        {remindersWork ? <><Toggle text="Remind me" on={save.reminder.on} onChange={remind} /><Row text="Time" value={`${two(hour)}:${two(minute)}`} onPress={() => show('time')} last /></>
          : <T size={16} color={C.soft} style={{ paddingVertical: 14 }}>Reminders will come with the iPhone app. They don't work on the web.</T>}
      </Section>
      {note ? <T size={15} color={C.berry} center>{note}</T> : null}
      <Section id="feel" title="Sound and haptics" value={save.sound && save.haptics ? 'On' : save.sound ? 'Sound' : save.haptics ? 'Haptics' : 'Off'}>
        <Toggle text="Sound" on={save.sound} onChange={sound => update(s => ({ ...s, sound }))} />
        <Toggle text="Haptics" on={save.haptics} onChange={haptics => update(s => ({ ...s, haptics }))} last />
      </Section>
      <Button quiet text="Start over" onPress={() => show('reset')} id="reset" />
      <T size={14} color={C.soft} center>Quitpile {version}. Everything is stored on this phone only.</T>

      <Sheet open={!!open} onClose={() => setOpen(null)} title={TITLES[kind]}>
        {kind === 'perDay' || kind === 'perPack' ? <><Stepper value={n} onChange={setN} max={100} id="n" />{fromToday}<Button text="Save" id="save" onPress={() => done(s => changeHabit(s, today, { [kind]: n }))} /></> : null}
        {kind === 'price' ? <><AmountInput text={text} onText={setText} currency={save.currency} id="amount" />{fromToday}<Button text="Save" id="save" disabled={!price} onPress={() => done(s => changeHabit(s, today, { packPrice: price! }))} /></> : null}
        {kind === 'currency' ? <><Chips items={CURRENCIES} value={save.currency} onPick={currency => done(s => ({ ...s, currency }))} /><T size={15} color={C.soft} center>Only the sign changes. Amounts are not converted.</T></> : null}
        {kind === 'quit' ? <><Card style={{ padding: 12 }}><Month at={date} min="2000-01-01" max={addDays(today, 60)} onDay={setDate} cell={d => (d === date ? { bg: C.berry, color: '#fff', label: 'chosen' } : { color: C.ink })} /></Card><T size={15} color={C.soft} center>{longDate(date)}. Days before it don't count.</T><Button text="Save" id="save" onPress={() => done(s => ({ ...s, quitDate: date }))} /></> : null}
        {kind === 'time' ? <><Stepper value={time[0]} min={0} max={23} onChange={x => setTime([x, time[1]])} show={x => two(x)} /><Stepper value={time[1] / 5} min={0} max={11} onChange={x => setTime([time[0], x * 5])} show={x => two(x * 5)} /><Button text="Save" id="save" onPress={() => done(s => ({ ...s, reminder: { ...s.reminder, hour: time[0], minute: time[1] } }))} /></> : null}
        {kind === 'reset' ? <><T size={16} color={C.soft}>This deletes your days and your savings from this phone. It can't be undone.</T><Button text="Delete everything" id="reset-yes" onPress={() => { setOpen(null); reset(); }} /><Link text="Keep my savings" onPress={() => setOpen(null)} /></> : null}
      </Sheet>
    </Page>
  );
};
/** Closed it is one row with the most important values. It opens softly to what it holds. */
const Section = ({ id, title, value, children }: { id: string; title: string; value: string; children: ReactNode }) => {
  const still = useStill(), [open, setOpen] = useState(false), [there, setThere] = useState(false), [tall, setTall] = useState(0), v = useRef(new Animated.Value(0)).current;
  const toggle = () => {
    const to = !open; setOpen(to); if (to) setThere(true);
    Animated.timing(v, { toValue: to ? 1 : 0, duration: still ? 0 : 260, easing: Easing.inOut(Easing.quad), useNativeDriver: false }).start(({ finished }) => { if (finished && !to) setThere(false); });
  };
  return (
    <Card style={{ paddingVertical: 4, gap: 0 }}>
      <Pressable testID={'section-' + id} onPress={toggle} accessibilityRole="button" accessibilityLabel={`${title}, ${value}`} accessibilityState={{ expanded: open }} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 54, gap: 8 }}>
        <T size={18} w="heavy" style={{ flex: 1 }}>{title}</T>
        <Animated.View style={{ opacity: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}><T size={16} w="bold" color={C.soft}>{value}</T></Animated.View>
        <Animated.View style={{ marginRight: -4, transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) }] }}><Icon name="right" color={C.berry} width={2.2} /></Animated.View>
      </Pressable>
      <Animated.View style={{ overflow: 'hidden', height: Animated.multiply(v, tall), opacity: v }}>
        {there ? <View onLayout={e => setTall(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, top: 0, borderTopWidth: 1, borderTopColor: C.line }}>{children}</View> : null}
      </Animated.View>
    </Card>
  );
};
const line = (last?: boolean) => ({ flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, minHeight: 54, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line });
const Row = ({ text, value, onPress, last }: { text: string; value: string; onPress: () => void; last?: boolean }) => <Pressable onPress={onPress} accessibilityRole="button" style={line(last)}><T size={17}>{text}</T><T size={17} w="heavy" color={C.berry}>{value}</T></Pressable>;
const Toggle = ({ text, on, onChange, last }: { text: string; on: boolean; onChange: (v: boolean) => void; last?: boolean }) => <View style={line(last)}><T size={17}>{text}</T><Switch value={on} onValueChange={onChange} accessibilityLabel={text} trackColor={{ true: C.berry, false: C.rose }} thumbColor="#fff" {...({ activeThumbColor: '#fff' } as object)} /></View>;
