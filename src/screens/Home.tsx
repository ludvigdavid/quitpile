import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { addDays, coinsSaved, costPerDay, daysBetween, freeDays, habitOn, money, saved, streak, unanswered, type Beta, type Save, type Status } from '../engine/savings';
import { feel } from '../native/feel';
import { Pile, type PileHandle } from '../pile/Pile';
import { longDate } from '../ui/Month';
import { Hold } from '../ui/Hold';
import { Bar, Button, Digits, Link, Press, T } from '../ui/parts';
import { C } from '../ui/theme';

export const PANEL = 148;
const chip = { height: 38, borderRadius: 19, paddingHorizontal: 15, backgroundColor: C.blush, justifyContent: 'center' as const };
const AnimatedPath = Animated.createAnimatedComponent(Path);

export const Home = ({ save, today, active, width, height, setDay, setBeta }: { save: Save; today: string; active: boolean; width: number; height: number; setDay: (day: string, s: Status | null) => void; setBeta: (b: Beta) => void }) => {
  const inset = useSafeAreaInsets(), beta = save.beta, panel = PANEL + (beta ? 52 : 0), floor = height - panel;
  const pile = useRef<PileHandle>(null), shown = useRef(coinsSaved(save, today) + (beta?.coins ?? 0));
  const coins = coinsSaved(save, today) + (beta?.coins ?? 0), total = saved(save, today), days = streak(save, today), missing = unanswered(save, today), status = save.days[today];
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
      <View style={{ position: 'absolute', left: 0, right: 0, top: floor, height: panel, backgroundColor: C.card }} />
      <View style={{ paddingTop: inset.top + 22, alignItems: 'center', gap: 4 }}>
        <T size={16} w="bold" color={C.soft}>Saved so far</T>
        <Digits text={money(total, save.currency)} size={Math.min(60, (width - 40) / (money(total, save.currency).length * 0.58))} />
        <View style={{ backgroundColor: C.card, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 7, marginTop: 4 }}>
          <T size={15} w="heavy" color={C.berry}>{days ? `${days} ${days === 1 ? 'day' : 'days'} smoke-free` : wait > 0 ? `${wait} ${wait === 1 ? 'day' : 'days'} to go` : freeDays(save, today).length ? 'A new streak starts now' : 'Your first day'}</T>
        </View>
        {showGoal && save.goal ? <View style={{ width: width * 0.56, marginTop: 14, gap: 6 }}><Bar part={total / save.goal.amount} /><T size={14} w="bold" color={C.soft} center>{total >= save.goal.amount ? `${save.goal.name || 'Goal'} reached` : `${save.goal.name || 'Goal'}: ${money(save.goal.amount, save.currency)}`}</T></View> : null}
      </View>

      <Pile ref={pile} width={width} height={height} floor={floor} top={inset.top + (showGoal ? 215 : 165)} start={shown.current} active={active} sound={save.sound} haptics={save.haptics} meter={beta?.meter} limit={beta?.limit} />

      {beta ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ position: 'absolute', left: 0, right: 0, bottom: 4, height: 48 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 22, alignItems: 'center' }}>
        {([['+100', 100], ['+1 000', 1000], ['+10 000', 10000], ['+1 month', costPerDay(habitOn(save, today)) * 30], ['+1 year', costPerDay(habitOn(save, today)) * 365]] as [string, number][]).map(([t, n]) => <Press key={t} id={'add' + t} onPress={() => setBeta({ ...beta, coins: Math.min(1e7, beta.coins + Math.round(n)) })} style={chip}><T size={15} w="bold" color={C.berry}>{t}</T></Press>)}
        {beta.coins ? <Press id="clear" onPress={() => setBeta({ ...beta, coins: 0 })} style={[chip, { backgroundColor: C.line }]}><T size={15} w="bold">Remove test coins</T></Press> : null}
      </ScrollView> : null}
      <View style={{ position: 'absolute', left: 22, right: 22, top: floor, height: PANEL, justifyContent: 'center' }} pointerEvents="box-none">
        {wait > 0 ? <T size={17} w="bold" color={C.soft} center>Your first coins drop on {longDate(save.quitDate)}.</T>
          : ask ? <View style={{ gap: 14 }}>
            <T size={question.length > 40 ? 16 : 18} w="heavy" center>{question}</T>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}><Button quiet id="no" text={all ? 'Not all' : 'No'} onPress={() => (all ? setOne(true) : setDay(ask, 'slip'))} /></View>
              <View style={{ flex: 1 }}><Button id="yes" text={all ? 'Yes, all' : 'Yes'} onPress={() => yes(all ? missing : [ask])} /></View>
            </View></View>
          : status === 'free' ? <Undo onPress={() => { feel.tap(save); setDay(today, null); }} />
          : status === 'slip' ? <View style={{ gap: 4 }}><T size={18} w="heavy" center>Your money is still here</T><T size={16} color={C.soft} center>Your {money(total, save.currency)} stays. Start again tomorrow.</T><Link id="undo" text="Undo" onPress={() => setDay(today, null)} /></View>
          : <Hold text="I'm smoke-free today" width={width - 44} on={save} onDone={() => yes([today])}><Link id="slip" text="I smoked today" onPress={() => { feel.tap(save); setDay(today, 'slip'); }} /></Hold>}
      </View>
    </View>
  );
};

/** What the button becomes after checking in: a tick that draws itself, and a calm Undo for the rest of the day. */
const Undo = ({ onPress }: { onPress: () => void }) => {
  const v = useRef(new Animated.Value(0)).current, since = useRef(Date.now());
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [v]);
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 }}>
        <Animated.View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.berry, alignItems: 'center', justifyContent: 'center', transform: [{ scale: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.4, 1.15, 1] }) }] }}>
          <Svg width={19} height={19} viewBox="0 0 24 24" fill="none"><AnimatedPath d="M5 12.5 10 17.5 19.5 7" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={[24, 24]} strokeDashoffset={v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [24, 24, 0] })} /></Svg>
        </Animated.View>
        <T size={18} w="heavy" color={C.berry}>Smoke-free today</T>
      </View>
      <Button quiet id="undo" text="Undo" onPress={() => { if (Date.now() - since.current > 700) onPress(); }} />
    </View>
  );
};
