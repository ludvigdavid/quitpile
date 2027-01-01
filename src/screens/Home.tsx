import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bank, type BankHandle } from '../bank/Bank';
import { addDays, coinSteps, costPerDay, daysBetween, habitOn, money, saved, streak, unanswered, type Beta, type Goal, type Save, type Status } from '../engine/savings';
import { feel } from '../native/feel';
import { Calm, Hold, MAIN } from '../ui/Hold';
import { longDate, shortDate } from '../ui/Month';
import { Button, Digits, Link, Press, Sheet, T } from '../ui/parts';
import { Strip, STRIP } from '../ui/Strip';
import { C } from '../ui/theme';

const PANEL = MAIN + 30, NUMBERS = 66;
const chip = { height: 38, borderRadius: 19, paddingHorizontal: 15, backgroundColor: C.blush, justifyContent: 'center' as const };

export const Home = ({ save, today, active, width, height, setDay, setBeta, openCalendar }: { save: Save; today: string; active: boolean; width: number; height: number; setDay: (day: string, s: Status | null) => void; setBeta: (b: Beta) => void; openCalendar: () => void }) => {
  const inset = useSafeAreaInsets(), beta = save.beta, panel = PANEL + (beta ? 46 : 0), floor = height - panel;
  const total = saved(save, today) + (beta?.coins ?? 0), days = streak(save, today), missing = unanswered(save, today), status = save.days[today], wait = daysBetween(today, save.quitDate);
  const bank = useRef<BankHandle>(null), numbers = useRef<NumbersHandle>(null), shown = useRef(total), target = useRef(total), late = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [oneByOne, setOne] = useState(false), [menu, setMenu] = useState(false);

  // The total follows the saved days, also when they are fixed in the calendar: one coin at a time up, and at once down.
  // New coins wait until this screen is seen.
  const show = (value: number, ms: number) => { shown.current = value; numbers.current?.show(value, ms); };
  const settle = () => { clearTimeout(late.current); if (shown.current !== target.current) show(target.current, 0); };
  useEffect(() => {
    if (!active) return settle(); // left in the middle of it
    const d = total - target.current;
    if (Math.abs(d) < 0.004) return;
    target.current = total; clearTimeout(late.current);
    if (d > 0) {
      bank.current?.drop(coinSteps(shown.current, total, save.currency), 380);
      late.current = setTimeout(settle, 9000); // whatever happens to the drawing, the sum gets there
    } else { bank.current?.leave(Math.round(-d)); show(total, 520); }
  }, [total, active]);
  useEffect(() => () => clearTimeout(late.current), []);
  useEffect(() => { if (!missing.length) setOne(false); }, [missing.length]);

  // One button for everything. It asks about the days without an answer first, then about today.
  const ask = missing[0], all = missing.length > 1 && !oneByOne, asked = all ? missing : [ask ?? today], n = missing.length, lately = ask && daysBetween(ask, today) === n;
  const name = asked[0] === today ? 'today' : asked[0] === addDays(today, -1) ? 'yesterday' : shortDate(asked[0]);
  const question = all ? (lately ? `Smoke-free the last ${n} days?` : `Smoke-free on ${n} open days?`) : ask ? `Smoke-free ${name === 'yesterday' ? name : 'on ' + name}?` : "I'm smoke-free today";
  const yes = () => { feel.check(save); bank.current?.confetti(width / 2, floor + 30); asked.forEach(d => setDay(d, 'free')); };
  const pick = (f: () => void) => { setMenu(false); f(); };
  const undo = () => { feel.tap(save); setDay(today, null); };

  return (
    <View style={{ width, height }}>
      <Bank ref={bank} width={width} height={height} top={inset.top + 6 + STRIP + NUMBERS + (save.goal ? 16 : 6)} floor={floor} active={active} sound={save.sound} haptics={save.haptics} full={total > 0} onValue={(v, last, gap) => { if (last) clearTimeout(late.current); show(v, gap > 190 ? 150 : 0); }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: inset.top + 6 }} pointerEvents="box-none">
        <Strip days={save.days} from={save.quitDate} today={today} onPress={openCalendar} />
        <Numbers ref={numbers} start={shown.current} longest={total} days={wait > 0 ? wait : days} label={`${(wait > 0 ? wait : days) === 1 ? 'day' : 'days'} ${wait > 0 ? 'to go' : 'in a row'}`} width={width} currency={save.currency} goal={save.goal} test={beta?.coins ?? 0} />
      </View>

      <View style={{ position: 'absolute', left: 22, right: 22, top: floor + 8 }}>
        {wait > 0 ? <Calm text={`Starts ${shortDate(save.quitDate)}`} note={`${wait} ${wait === 1 ? 'day' : 'days'} to go`} />
          : ask || !status ? <Hold key={asked[0] + all} text={question} width={width - 44} on={save} onDone={yes} onTap={() => { feel.tap(save); setMenu(true); }} />
          : status === 'free' ? <Calm key="free" id="undo" text="Undo" note="Smoke-free today" onPress={undo} />
          : <Calm key="slip" id="undo" text="A new start tomorrow" note="Tap to undo" onPress={undo} />}
      </View>
      {beta ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ position: 'absolute', left: 0, right: 0, bottom: 4, height: 42 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 22, alignItems: 'center' }}>
        {([['+1 day', 1], ['+1 month', 30], ['+1 year', 365]] as [string, number][]).map(([t, k]) => <Press key={t} id={'add' + t} onPress={() => setBeta({ coins: Math.min(1e7, beta.coins + Math.round(costPerDay(habitOn(save, today)) * k)) })} style={chip}><T size={15} w="bold" color={C.berry}>{t}</T></Press>)}
        {beta.coins ? <Press id="clear" onPress={() => setBeta({ coins: 0 })} style={[chip, { backgroundColor: C.line }]}><T size={15} w="bold">Remove test coins</T></Press> : null}
      </ScrollView> : null}

      <Sheet open={menu} onClose={() => setMenu(false)} title={all ? `${n} days without an answer` : name === 'today' ? 'Today' : name === 'yesterday' ? 'Yesterday' : longDate(asked[0])}>
        <Button id="menu-free" text={all ? 'Smoke-free all of them' : name === 'today' ? "I'm smoke-free" : 'I was smoke-free'} onPress={() => pick(yes)} />
        {all ? <Button quiet id="menu-each" text="Answer day by day" onPress={() => pick(() => setOne(true))} /> : <Button quiet id="menu-slip" text="I smoked" onPress={() => pick(() => setDay(asked[0], 'slip'))} />}
        <Link text="Close" onPress={() => setMenu(false)} />
      </Sheet>
    </View>
  );
};

type NumbersHandle = { show(value: number, ms: number): void };
/** Savings and days in a row. Redrawn by itself for every coin, so the rest of the screen can rest. */
const Numbers = forwardRef<NumbersHandle, { start: number; longest: number; days: number; label: string; width: number; currency: string; goal: Goal | null; test: number }>(function Numbers({ start, longest, days, label, width, currency, goal, test }, ref) {
  const [{ value, ms }, set] = useState({ value: start, ms: 520 });
  useImperativeHandle(ref, () => ({ show: (value, ms) => set({ value, ms }) }), []);
  const size = Math.min(42, (width - 164) / (money(Math.max(longest, value), currency).length * 0.58)), low = { marginTop: -3 };
  return (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, height: NUMBERS }}>
        <View>
          <View style={{ height: 50, justifyContent: 'flex-end' }}><Digits text={money(value, currency)} size={size} ms={ms} /></View>
          <T size={14} w="bold" color={C.soft} style={low}>{test ? `with ${money(test, currency)} for testing` : goal ? `of ${money(goal.amount, currency)} saved` : 'saved'}</T>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <View style={{ height: 50, justifyContent: 'flex-end' }}><Digits text={String(days)} size={size} color={C.berry} /></View>
          <T size={14} w="bold" color={C.soft} style={low}>{label}</T>
        </View>
      </View>
      {goal ? <View style={{ height: 5, borderRadius: 3, marginHorizontal: 22, marginTop: 5, backgroundColor: C.blush, overflow: 'hidden' }}><View style={{ height: 5, borderRadius: 3, backgroundColor: C.gold, width: `${Math.min(100, (value / goal.amount) * 100)}%` }} /></View> : null}
    </>
  );
});
