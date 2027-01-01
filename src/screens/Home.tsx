import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { addDays, daysBetween, freeDays, money, notSmoked, saved, streak, unanswered, type Save, type Status } from '../engine/savings';
import { feel } from '../native/feel';
import { Pile, type PileHandle } from '../pile/Pile';
import { longDate } from '../ui/Month';
import { Bar, Button, Digits, Link, T } from '../ui/parts';
import { C } from '../ui/theme';

export const PANEL = 148;
const AnimatedPath = Animated.createAnimatedComponent(Path);

export const Home = ({ save, today, active, width, height, setDay }: { save: Save; today: string; active: boolean; width: number; height: number; setDay: (day: string, s: Status | null) => void }) => {
  const inset = useSafeAreaInsets(), floor = height - PANEL;
  const pile = useRef<PileHandle>(null), shown = useRef(notSmoked(save, today));
  const coins = notSmoked(save, today), total = saved(save, today), days = streak(save, today), missing = unanswered(save, today), status = save.days[today];
  const showGoal = !!save.goal && floor - inset.top > 400; // very short screens keep the room for the pile
  const wait = daysBetween(today, save.quitDate);
  const [oneByOne, setOne] = useState(false);

  // The pile follows the saved days, also when they are fixed in the calendar. New coins wait until this screen is seen.
  useEffect(() => {
    if (!active) return;
    const d = coins - shown.current;
    if (!d) return;
    shown.current = coins;
    if (d > 0) pile.current?.rain(d, coins, 650); else pile.current?.settle(coins);
  }, [coins, active]);
  useEffect(() => { if (!missing.length) setOne(false); }, [missing.length]);

  const yes = (list: string[]) => {
    feel.check(save);
    pile.current?.confetti(width / 2, floor + 30);
    list.forEach(d => setDay(d, 'free'));
  };
  const ask = missing[0], all = missing.length > 1 && !oneByOne;
  const question = all ? (daysBetween(ask, today) === missing.length ? `Were you smoke-free the last ${missing.length} days?` : `${missing.length} days have no answer. Were you smoke-free on all of them?`) : ask === addDays(today, -1) ? 'Were you smoke-free yesterday?' : ask ? `Were you smoke-free on ${longDate(ask)}?` : '';

  return (
    <View style={{ width, height }}>
      <View style={{ position: 'absolute', left: width / 2 - width * 0.55, top: floor - width * 0.72, width: width * 1.1, height: width * 1.1, borderRadius: width, backgroundColor: C.blush }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: floor, height: PANEL, backgroundColor: C.card }} />
      <View style={{ paddingTop: inset.top + 22, alignItems: 'center', gap: 4 }}>
        <T size={16} w="bold" color={C.soft}>Saved so far</T>
        <Digits text={money(total, save.currency)} size={Math.min(60, (width - 40) / (money(total, save.currency).length * 0.58))} />
        <View style={{ backgroundColor: C.card, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 7, marginTop: 4 }}>
          <T size={15} w="heavy" color={C.berry}>{days ? `${days} ${days === 1 ? 'day' : 'days'} smoke-free` : wait > 0 ? `${wait} ${wait === 1 ? 'day' : 'days'} to go` : freeDays(save, today).length ? 'A new streak starts now' : 'Your first day'}</T>
        </View>
        {showGoal && save.goal ? <View style={{ width: width * 0.56, marginTop: 14, gap: 6 }}><Bar part={total / save.goal.amount} /><T size={14} w="bold" color={C.soft} center>{total >= save.goal.amount ? `${save.goal.name || 'Goal'} reached` : `${save.goal.name || 'Goal'}: ${money(save.goal.amount, save.currency)}`}</T></View> : null}
      </View>

      <Pile ref={pile} width={width} height={height} floor={floor} top={inset.top + (showGoal ? 215 : 165)} start={shown.current} active={active} sound={save.sound} haptics={save.haptics} meter={save.meter} />

      <View style={{ position: 'absolute', left: 22, right: 22, top: floor, height: PANEL, justifyContent: 'center' }} pointerEvents="box-none">
        {wait > 0 ? <T size={17} w="bold" color={C.soft} center>Your first coins drop on {longDate(save.quitDate)}.</T>
          : ask ? <View style={{ gap: 14 }}>
            <T size={question.length > 40 ? 16 : 18} w="heavy" center>{question}</T>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}><Button quiet id="no" text={all ? 'Not all' : 'No'} onPress={() => (all ? setOne(true) : setDay(ask, 'slip'))} /></View>
              <View style={{ flex: 1 }}><Button id="yes" text={all ? 'Yes, all' : 'Yes'} onPress={() => yes(all ? missing : [ask])} /></View>
            </View></View>
          : status === 'free' ? <View><Done /><Link id="undo" text="Undo" onPress={() => setDay(today, null)} /></View>
          : status === 'slip' ? <View style={{ gap: 4 }}><T size={18} w="heavy" center>Your money is still here</T><T size={16} color={C.soft} center>Your {money(total, save.currency)} stays. Start again tomorrow.</T><Link id="undo" text="Undo" onPress={() => setDay(today, null)} /></View>
          : <View><Button id="check" text="I'm smoke-free today" onPress={() => yes([today])} /><Link id="slip" text="I smoked today" onPress={() => { feel.tap(save); setDay(today, 'slip'); }} /></View>}
      </View>
    </View>
  );
};

/** The button after checking in: the tick draws itself. */
const Done = () => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [v]);
  return (
    <View style={{ height: 62, borderRadius: 31, backgroundColor: C.blush, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <Animated.View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.berry, alignItems: 'center', justifyContent: 'center', transform: [{ scale: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.4, 1.15, 1] }) }] }}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><AnimatedPath d="M5 12.5 10 17.5 19.5 7" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={[24, 24]} strokeDashoffset={v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [24, 24, 0] })} /></Svg>
      </Animated.View>
      <T size={18} w="heavy" color={C.berry}>Smoke-free today</T>
    </View>
  );
};
