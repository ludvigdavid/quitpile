import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, View } from 'react-native';
import { cells, clock, inWords, key, parts, type Save } from '../engine/time';
import { left, percent, progress, stepsFor } from '../engine/health';
import { words } from '../engine/words';
import { stats } from '../engine/stats';
import { Bar, Bubble, Cell, Fold, Line, Rise } from './Cell';
import { Confetti } from './Confetti';
import { tick } from './feel';
import { Icon, type IconName } from './icons';
import { useStill } from './motion';
import { shortDate } from './Month';
import { Digits, Press, T } from './parts';
import { Head } from './Stats';
import { useTaste } from './taste';
import { C, mix, SHADOW } from './theme';

const useNativeDriver = Platform.OS !== 'web', ICONS: Record<string, IconName> = { year: 'star', month: 'moon', week: 'week', day: 'sun' }, GAP = 9;
/** Years, months, weeks or days: one box in the row. */
const Count = ({ n, unit, width, height }: { n: number; unit: string; width: number; height: number }) => {
  const { font, accent } = useTaste(), still = useStill(), v = useRef(new Animated.Value(1)).current, old = useRef(n), side = width < 74 ? 9 : 12, tall = height * 0.31, size = Math.min(tall / font.tall, (width - side * 2 + 4) / (Math.max(2, String(n).length) * font.wide));
  useEffect(() => { if (old.current === n) return; old.current = n; if (still) return; v.setValue(1.09); Animated.spring(v, { toValue: 1, speed: 8, bounciness: 14, useNativeDriver }).start(); }, [n]);
  return (
    <Animated.View testID={'cell-' + unit} accessible accessibilityLabel={`${n} ${n === 1 ? unit : unit + 's'}`} style={{ width, height, borderRadius: 22, backgroundColor: C.card, boxShadow: SHADOW, transform: [{ scale: v }], paddingHorizontal: side, paddingVertical: height * 0.11, justifyContent: 'space-between' }}>
      <Icon name={ICONS[unit]} size={height * 0.18} color={n ? accent : C.faint} />
      <View style={{ height: size * font.tall }}><View style={{ position: 'absolute', top: size * (font.tall - font.base), left: -size * 0.03 }}><Digits text={String(n)} size={size} color={n ? accent : C.faint} /></View></View>
      <T exact size={Math.min(14, (width - side * 2) / 3.8)} color={C.soft}>{unit[0].toUpperCase() + unit.slice(1) + (n === 1 ? '' : 's')}</T>
    </Animated.View>
  );
};
/** Hours, minutes and seconds, each digit in a place of its own so nothing moves sideways. */
const Clock = ({ save, now, width, height }: { save: Save; now: number; width: number; height: number }) => {
  const { font, accent } = useTaste(), c = clock(save, now), size = (height * 0.34) / font.tall, digits = (t: string) => <View style={{ flexDirection: 'row', justifyContent: 'center' }}>{[...t].map((d, i) => <View key={t.length - i} style={{ width: size * font.wide, alignItems: 'center' }}><T size={size} w="heavy" color={accent} fixed>{d}</T></View>)}</View>;
  return (
    <Cell style={{ width, height, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 }}>
      <View testID="clock" accessible accessibilityLabel={`${c.h}:${c.m}:${c.s} ${c.what}`} style={{ flex: 1, flexDirection: 'row' }}>{([[c.h, 'hours'], [c.m, 'min'], [c.s, 'sec']] as const).map(([t, name]) => <View key={name} style={{ flex: 1 }}>{digits(t)}<T exact size={13} color={C.soft} center style={{ marginTop: -2 }}>{name}</T></View>)}</View>
      <View style={{ width: Math.min(104, width * 0.27), paddingLeft: 12, borderLeftWidth: 1, borderLeftColor: C.line }}><T exact size={15} color={C.soft}>{c.what}</T></View>
    </Cell>
  );
};
/** The button that counts today in, and takes it back. */
const Main = ({ free, on, width, height, onPress }: { /** Smoke-free or Vape-free. */ free: string; on: boolean; width: number; height: number; onPress: () => void }) => {
  const { accent, tint } = useTaste(), still = useStill(), press = useRef(new Animated.Value(1)).current, glow = useRef(new Animated.Value(0)).current, to = (x: number) => Animated.spring(press, { toValue: x, speed: 30, bounciness: 12, useNativeDriver }).start();
  useEffect(() => { if (on || still) { glow.setValue(0); return; } const a = Animated.loop(Animated.sequence([Animated.timing(glow, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver }), Animated.delay(900)])); a.start(); return () => a.stop(); }, [on]);
  return (
    <Pressable testID="today" onPress={onPress} onPressIn={() => to(0.96)} onPressOut={() => to(1)} accessibilityRole="button" accessibilityLabel={on ? `Undo ${free.toLowerCase()} day` : `${free} day`}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', width, height, borderRadius: 22, borderWidth: 3, borderColor: accent, opacity: glow.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.35, 0] }), transform: [{ scaleX: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.045] }) }, { scaleY: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) }] }} />
      <Animated.View style={{ width, height, borderRadius: 22, backgroundColor: on ? tint : accent, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', boxShadow: on ? undefined : `0px 8px 14px -6px ${accent}66`, transform: [{ scale: press }] }}>
        <Icon name={on ? 'undo' : 'check'} size={23} width={2.6} color={on ? accent : '#fff'} /><T exact size={19} w="heavy" color={on ? accent : '#fff'}>{on ? 'Undo' : `${free} day`}</T>
      </Animated.View>
    </Pressable>
  );
};
const Short = ({ name, part, note }: { name: string; part: number; note: string }) => <View style={{ gap: 5 }}>
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><T size={15} w="heavy" style={{ flexShrink: 1 }}>{name}</T><T size={15} w="heavy" color={useTaste().accent}>{percent(part)}</T></View><Bar part={part} /><T size={13} color={C.soft}>{note}</T>
</View>;
/** Money saved, and how far the next health steps are. Only drawn again when the minute changes. */
const More = memo(function More({ save, now, onHabits }: { save: Save; now: number; onHabits: () => void }) {
  const ms = now - save.since, money = stats(save, now).find(s => s.id === 'money'), steps = stepsFor(save).map(s => ({ name: s.name, part: progress(s, ms), note: left(s, ms) })), ahead = steps.filter(s => s.part < 1), done = steps.length - ahead.length;
  return <>
    <Rise i={6}>{money ? <Fold id="home-money" head={<Head icon="coin" name={money.name} value={money.value} part={money.part} note={money.goal} />}>{money.lines.map(([a, b]) => <Line key={a} name={a} value={b} />)}</Fold>
      : <Cell><Pressable testID="habits" onPress={onHabits} accessibilityRole="button" style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name="coin" /><View style={{ flex: 1 }}><T size={16} w="heavy">Money saved</T><T size={14} color={C.soft}>Tap to {words(save).add.toLowerCase()}</T></View></Pressable></Cell>}</Rise>
    <Rise i={7}><Fold id="home-health" head={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name="heart" /><View style={{ flex: 1 }}><T size={16} w="heavy">Health</T><T size={14} color={C.soft}>{done} of {steps.length} steps accomplished</T></View></View>} more={ahead.slice(0, 3).map(s => <Short key={s.name} {...s} />)}>{ahead.slice(3).map(s => <Short key={s.name} {...s} />)}<T size={14} color={C.soft}>Time passed towards what usually happens, not a measurement of you. Statistics has the sources.</T></Fold></Rise>
  </>;
});
export const Home = ({ save, now, width, height, top, bottom, onDay, onHabits, onSettings }: { onSettings: () => void; save: Save; now: number; width: number; /** What is free between the top and the tabs. */ height: number; top: number; bottom: number; onDay: (d: string) => void; onHabits: () => void }) => {
  const { accent, tint } = useTaste(), today = key(new Date(now)), on = !!save.days[today], ahead = save.since > now, [shot, setShot] = useState(0), [at, setAt] = useState(0), w = width - 40, low = height < 520, minute = Math.max(Math.floor(now / 6e4) * 6e4, Math.min(save.since, now));
  const button = low ? 54 : 62, clockHigh = low ? 62 : 76, gap = low ? 10 : 12, cell = (w - GAP * 3) / 4, high = low ? 104 : 122;
  const four = ahead ? cells(save, now).map(c => ({ ...c, n: parts(now, save.since).find(p => p.unit === c.unit)?.n ?? 0 })) : cells(save, now);
  return (
    <ScrollView testID="page" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: top + (low ? 4 : 12), paddingBottom: bottom + 22, paddingHorizontal: 20, gap }}>
      <View style={{ paddingRight: 52 }}><T size={low ? 25 : 32} w="heavy" fixed>{ahead ? `Soon ${words(save).free.toLowerCase()}` : words(save).free}</T><T exact size={15} color={C.soft} style={{ marginTop: -2 }}>{ahead ? 'From' : 'Since'} {shortDate(key(new Date(save.since)))}</T><View style={{ position: 'absolute', right: -2, top: low ? 0 : 4 }}><Press id="settings" label="Settings" onPress={onSettings} style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: tint }}><Icon name="gear" size={25} color={accent} /></Press></View></View>
      <View testID="time" accessibilityLabel={inWords(four)} style={{ flexDirection: 'row', gap: GAP }}>{four.map((c, i) => <Rise key={c.unit} i={i}><Count {...c} width={cell} height={high} /></Rise>)}</View>
      <Rise i={4}><Clock save={save} now={now} width={w} height={clockHigh} /></Rise>
      {ahead ? null : <View onLayout={e => setAt(e.nativeEvent.layout.y)}><Rise i={5}><Main free={words(save).free} on={on} width={w} height={button} onPress={() => { tick(); if (!on) setShot(shot + 1); onDay(today); }} /></Rise></View>}
      <More save={save} now={minute} onHabits={onHabits} />
      {ahead ? null : <Confetti shot={shot} x={20 + w / 2} y={at + button / 2} width={w} colors={[accent, mix('#FFFFFF', accent, 0.55), mix('#FFFFFF', accent, 0.25), '#FFC83D', accent, '#FF8FA3']} />}
    </ScrollView>
  );
};
