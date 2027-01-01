import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { View } from 'react-native';
import { useInset } from '../ui/inset';
import { Bank, type BankHandle } from '../bank/Bank';
import { coinSteps, daysBetween, money, saved, streak, type Goal, type Save, type Status } from '../engine/savings';
import { feel } from '../native/feel';
import { Calm, Hold, MAIN } from '../ui/Hold';
import { shortDate } from '../ui/Month';
import { Digits, T } from '../ui/parts';
import { C } from '../ui/theme';
import { Week, WEEK } from '../ui/Week';

const PANEL = MAIN + 30, NUMBERS = 66;

export const Home = ({ save, today, active, width, height, setDay, openCalendar }: { save: Save; today: string; active: boolean; width: number; height: number; setDay: (day: string, s: Status | null) => void; openCalendar: () => void }) => {
  const inset = useInset(), floor = height - PANEL;
  const total = saved(save, today), days = streak(save, today), wait = daysBetween(today, save.quitDate);
  const bank = useRef<BankHandle>(null), numbers = useRef<NumbersHandle>(null), shown = useRef(total), target = useRef(total), late = useRef<ReturnType<typeof setTimeout>>(undefined);
  const on = useRef(save); on.current = save;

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

  const fresh = useRef(false); // the button was just used, so it may move as it changes
  const yes = () => { fresh.current = true; feel.check(save); bank.current?.confetti(width / 2, floor + 30); setDay(today, 'free'); };
  const fill = useCallback((d: string) => { feel.tap(on.current); setDay(d, 'free'); }, [setDay]);

  return (
    <View style={{ width, height }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: inset.top + 6 }} pointerEvents="box-none">
        <Week days={save.days} from={save.quitDate} today={today} width={width} onFill={fill} onOpen={openCalendar} />
        <Numbers ref={numbers} start={shown.current} longest={total} days={wait > 0 ? wait : days} label={`${(wait > 0 ? wait : days) === 1 ? 'day' : 'days'} ${wait > 0 ? 'to go' : 'in a row'}`} width={width} currency={save.currency} goal={save.goal} />
      </View>
      {/* After the numbers, so the coins fall in front of them */}
      <Bank ref={bank} width={width} height={height} top={inset.top + 6 + WEEK + NUMBERS + (save.goal ? 16 : 6)} floor={floor} active={active} sound={save.sound} haptics={save.haptics} full={total > 0} onValue={(v, last, gap) => { if (last) clearTimeout(late.current); show(v, gap > 190 ? 150 : 0); }} />

      <View style={{ position: 'absolute', left: 22, right: 22, top: floor + 8 }}>
        {wait > 0 ? <Calm text={`Starts ${shortDate(save.quitDate)}`} label={`Starts ${shortDate(save.quitDate)}`} />
          : save.days[today] ? <Calm key="free" id="undo" text="Undo" label="Undo. You are smoke-free today" fresh={fresh.current} onPress={() => { feel.tap(save); fresh.current = true; setDay(today, null); }} />
          : <Hold key="hold" text="Hold if smoke-free" fresh={fresh.current} width={width - 44} on={save} onDone={yes} />}
      </View>
    </View>
  );
};

type NumbersHandle = { show(value: number, ms: number): void };
/** Savings and days in a row. Redrawn by itself for every coin, so the rest of the screen can rest. */
const Numbers = forwardRef<NumbersHandle, { start: number; longest: number; days: number; label: string; width: number; currency: string; goal: Goal | null }>(function Numbers({ start, longest, days, label, width, currency, goal }, ref) {
  const [{ value, ms }, set] = useState({ value: start, ms: 520 });
  useImperativeHandle(ref, () => ({ show: (value, ms) => set({ value, ms }) }), []);
  const size = Math.min(42, (width - 164) / (money(Math.max(longest, value), currency).length * 0.58)), low = { marginTop: -3 };
  return (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, height: NUMBERS }}>
        <View>
          <View style={{ height: 50, justifyContent: 'flex-end' }}><Digits text={money(value, currency)} size={size} ms={ms} /></View>
          <T size={14} w="bold" color={C.soft} style={low}>{goal ? `of ${money(goal.amount, currency)} saved` : 'saved'}</T>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <View style={{ height: 50, justifyContent: 'flex-end' }}><Digits text={String(days)} size={size} color={C.berry} /></View>
          <T size={14} w="bold" color={C.soft} style={low}>{label}</T>
        </View>
      </View>
      {goal ? <View style={{ height: 5, borderRadius: 3, marginHorizontal: 22, marginTop: 5, backgroundColor: C.card, overflow: 'hidden' }}><View style={{ height: 5, borderRadius: 3, backgroundColor: C.gold, width: `${Math.min(100, (value / goal.amount) * 100)}%` }} /></View> : null}
    </>
  );
});
