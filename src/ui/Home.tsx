import { memo, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, View, type GestureResponderEvent } from 'react-native';
import { badges } from '../engine/badges';
import { home, type PartId } from '../engine/home';
import { addDays, cells, clock, firstDay, inWords, key, parse, parts, type Save } from '../engine/time';
import { left, percent, progress, stepsFor } from '../engine/health';
import { told } from '../engine/items';
import { countdown, due, inTurn, nameOf, nextAt, opened, partOf, type Reward } from '../engine/rewards';
import { words } from '../engine/words';
import { stats } from '../engine/stats';
import { Bar, Bubble, Cell, Fold, Line, Rise } from './Cell';
import { party, useScreen } from './Confetti';
import { tick } from './feel';
import { Icon, type IconName } from './icons';
import { useStill } from './motion';
import { longDate, shortDate } from './Month';
import { Button, Digits, Press, Sheet, T } from './parts';
import { spot } from './party';
import { Held, Sort } from './Sort';
import { Waiting } from './Waiting';
import { useTaste } from './taste';
import { C, mix } from './theme';

const useNativeDriver = Platform.OS !== 'web', GAP = 9;
/** Years, months, weeks or days: one box in the row. */
const Count = ({ n, unit, width, height }: { n: number; unit: string; width: number; height: number }) => {
  const { font, accent, tint } = useTaste(), still = useStill(), v = useRef(new Animated.Value(1)).current, old = useRef(n), size = Math.min((height * 0.33) / font.tall, (width - 12) / (Math.max(2, String(n).length) * font.wide)), color = n ? accent : mix(tint, accent, 0.3);
  useEffect(() => { if (old.current === n) return; old.current = n; if (still) return; v.setValue(1.09); Animated.spring(v, { toValue: 1, speed: 8, bounciness: 14, useNativeDriver }).start(); }, [n]);
  return (
    <Animated.View testID={'cell-' + unit} accessible accessibilityLabel={`${n} ${n === 1 ? unit : unit + 's'}`} style={{ width, height, borderRadius: 20, backgroundColor: tint, transform: [{ scale: v }], alignItems: 'center', justifyContent: 'center', gap: height * 0.11 }}>
      <View style={{ height: height * 0.33, justifyContent: 'flex-end' }}><View style={{ height: size * font.tall }}><View style={{ marginTop: size * (font.tall - font.base) }}><Digits text={String(n)} size={size} color={color} /></View></View></View>
      <T exact size={Math.min(14, (width - 12) / 3.7)} color={C.soft}>{unit[0].toUpperCase() + unit.slice(1) + (n === 1 ? '' : 's')}</T>
    </Animated.View>
  );
};
/** Hours, minutes and seconds, each digit in a place of its own so nothing moves sideways. */
const Clock = ({ save, now, size: tall }: { save: Save; now: number; size: number }) => {
  const { font, accent } = useTaste(), c = clock(save, now), size = tall / font.tall, today = c.what === 'today';
  return (
    <View testID="clock" accessible accessibilityLabel={`${c.h}:${c.m}:${c.s} ${c.what}`} style={{ alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'baseline' }}>{([[c.h, 'h'], [c.m, 'min'], [c.s, 's']] as const).map(([t, name]) => <View key={name} style={{ flexDirection: 'row', alignItems: 'baseline' }}>{[...t].map((d, i) => <View key={i} style={{ width: size * font.wide, alignItems: 'center' }}><T size={size} w="heavy" color={accent} fixed>{d}</T></View>)}<T exact size={14} color={C.soft} style={{ marginLeft: 3, marginRight: 9 }}>{name}</T></View>)}{today ? <T exact size={14} color={C.soft}>today</T> : null}</View>
      {today ? null : <T exact size={14} color={C.soft} style={{ marginTop: -3 }}>{c.what}</T>}
    </View>
  );
};
/** The last seven days, today to the right. A tap marks a day or clears it, as in the calendar. */
const Week = ({ save, today, width, onDay }: { save: Save; today: string; width: number; onDay: (d: string) => void }) => {
  const { accent, fill } = useTaste(), screen = useScreen(), one = width / 7, dot = Math.min(36, one - 5), first = firstDay(save);
  return <View style={{ flexDirection: 'row' }}>{Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map(d => { const on = !!save.days[d], now = d === today, open = d >= first && d <= today; return (
    <Pressable key={d} testID={'week-' + d} disabled={!open} onPress={e => { tick(); if (!on) party(spot(e, screen), { n: now ? 64 : 32, width: 40, hard: now ? 1 : 0 }); onDay(d); }} accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: !open }} accessibilityLabel={`${now ? 'Today' : longDate(d)}${on ? ', marked' : ''}`} style={{ width: one, alignItems: 'center', gap: 4 }}>
      <T exact size={13} w={now ? 'heavy' : 'bold'} color={now ? accent : open ? C.soft : C.faint}>{'SMTWTFS'[parse(d).getDay()]}</T>
      <View style={{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: on ? fill : now ? C.card : C.field, borderWidth: now && !on ? 2 : 0, borderColor: accent, alignItems: 'center', justifyContent: 'center' }}>{on ? <Icon name="check" size={dot * 0.5} width={3} color="#fff" /> : <T exact size={14} w="heavy" color={now ? accent : open ? C.soft : C.faint}>{Number(d.slice(8))}</T>}</View>
    </Pressable>); })}</View>;
};
/** The button that counts today in, and takes it back. */
const Main = ({ free, on, width, height, onPress }: { /** Smoke-free or Vape-free. */ free: string; on: boolean; width: number; height: number; onPress: (e: GestureResponderEvent) => void }) => {
  const { accent, fill, tint, dark } = useTaste(), still = useStill(), press = useRef(new Animated.Value(1)).current, glow = useRef(new Animated.Value(0)).current, to = (x: number) => Animated.spring(press, { toValue: x, speed: 30, bounciness: 12, useNativeDriver }).start();
  useEffect(() => { if (on || still) { glow.setValue(0); return; } const a = Animated.loop(Animated.sequence([Animated.timing(glow, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver }), Animated.delay(900)])); a.start(); return () => a.stop(); }, [on]);
  return (
    <Pressable testID="today" onPress={onPress} onPressIn={() => to(0.96)} onPressOut={() => to(1)} accessibilityRole="button" accessibilityLabel={on ? `Undo ${free.toLowerCase()} day` : `${free} day`}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', width, height, borderRadius: 22, borderWidth: 3, borderColor: accent, opacity: glow.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.35, 0] }), transform: [{ scaleX: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.045] }) }, { scaleY: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) }] }} />
      <Animated.View style={{ width, height, borderRadius: 22, backgroundColor: on ? tint : fill, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', boxShadow: on || dark ? undefined : `0px 8px 14px -6px ${fill}66`, transform: [{ scale: press }] }}>
        <Icon name={on ? 'undo' : 'check'} size={23} width={2.6} color={on ? accent : '#fff'} /><T exact size={19} w="heavy" color={on ? accent : '#fff'}>{on ? 'Undo' : `${free} day`}</T>
      </Animated.View>
    </Pressable>
  );
};
const Short = ({ name, part, note }: { name: string; part: number; note: string }) => <View style={{ gap: 5 }}>
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><T size={15} w="heavy" style={{ flexShrink: 1 }}>{name}</T><T size={15} w="heavy" color={useTaste().accent}>{percent(part)}</T></View><Bar part={part} /><T size={13} color={C.soft}>{note}</T>
</View>;
/** What a part is called, and what it shows closed and open. */
const Row = ({ icon, name, note, value }: { icon: IconName; name: string; note: string; value: string }) => { const small = useScreen().width < 350; return <View style={{ flexDirection: 'row', alignItems: 'center', gap: small ? 8 : 12 }}><Bubble name={icon} size={small ? 30 : 38} /><View style={{ flex: 1 }}><T size={small ? 15 : 16} w="heavy">{name}</T><T size={13} color={C.soft}>{note}</T></View><T size={small ? 15 : 17} w="heavy" color={useTaste().accent} style={{ flexShrink: 0 }}>{value}</T></View>; };
const look = (save: Save, now: number) => {
  const all = stats(save, now), ms = now - save.since, steps = stepsFor(save).map(s => ({ name: s.name, part: progress(s, ms), note: left(s, ms) })), ahead = steps.filter(s => s.part < 1), next = badges(save, now).find(b => b.kind === 'time' && !b.on);
  return (id: PartId): { icon: IconName; name: string; note: string; value: string; part: number; body?: ReactNode } | null => {
    if (id === 'health') return { icon: 'heart', name: 'Health', note: ahead[0] ? `${ahead[0].name} ${percent(ahead[0].part)}` : 'All accomplished', value: `${steps.length - ahead.length} of ${steps.length}`, part: 0, body: <>{ahead.map(s => <Short key={s.name} {...s} />)}<T size={14} color={C.soft}>Time passed towards what usually happens, not a measurement of you. Statistics has the sources.</T></> };
    if (id === 'reward') {
      const [first, ...later] = inTurn(save, now), had = opened(save, now), part = first ? partOf(save, first, now) : 1, title = first ? countdown(save, first, now) : 'Rewards'; if (!first && !had.length) return null;
      return { icon: 'gift', name: title, note: first ? (title === 'Reward today' && !save.days[key(new Date(now))] ? 'Yours when you mark today' : 'A surprise is waiting') : `${had.length} opened`, value: '', part, body: <>{first ? <View style={{ gap: 5 }}><Bar part={part} /><T size={13} color={C.soft}>{first.badge ? `Opens with the badge ${nameOf(save, first, now)}` : `Opens after ${nextAt(save, first)} ${words(save).free.toLowerCase()} ${nextAt(save, first) === 1 ? 'day' : 'days'}`}</T></View> : null}{later.map(r => <Line key={r.id} name={nameOf(save, r, now)} value={countdown(save, r, now).replace('Reward ', '')} />)}{had.map(r => <Line key={r.at + r.day + r.text} name={r.name} value={told(r.text)} />)}</> };
    }
    if (id === 'badge') return next ? { icon: 'medal', name: 'Next badge', note: next.left, value: next.name, part: next.part } : null;
    const s = all.find(x => x.id === (id === 'units' ? (save.quit === 'vape' ? 'vapes' : 'cigarettes') : id)); if (!s) return id === 'money' ? { icon: 'coin', name: 'Money saved', note: `Tap to ${words(save).add.toLowerCase()}`, value: '', part: 0 } : null;
    return { icon: s.icon, name: id === 'row' ? 'Days in a row' : s.name, note: s.goal, value: s.value, part: s.part, body: <>{id === 'money' ? null : <View style={{ gap: 5 }}><Bar part={s.part} /><T size={13} color={C.soft}>{percent(s.part)}</T></View>}{s.lines.map(([a, b]) => <Line key={a} name={a} value={b} />)}</> };
  };
};
/** Money in a cell of its own, with a bar; then health and more in her order: hold one and drag it, or Edit. Only drawn again when the minute changes. */
const More = memo(function More({ save, now, width, onHabits, onBadges, onWaiting, onArrange, onDragging }: { onWaiting: (r: Reward) => void; save: Save; now: number; width: number; onHabits: () => void; onBadges: () => void; onArrange: (ids: PartId[]) => void; onDragging: (on: boolean) => void }) {
  const { accent, fill, tint } = useTaste(), { shown, hidden } = home(save), wait = due(save, now), of = look(save, now), [edit, setEdit] = useState(false), cash = shown.includes('money') ? of('money') : null, free = shown.filter(id => id !== 'money'), put = (ids: PartId[]) => onArrange(shown.includes('money') ? ['money', ...ids] : ids), items = [...(wait.length && !free.includes('reward') ? ['reward' as const] : []), ...free].map(id => ({ id, x: of(id) })).filter(i => i.x); // one that waits also shows when its row is hidden
  const row = (id: PartId, x: NonNullable<ReturnType<typeof of>>) => id === 'reward' && wait.length ? <Waiting save={save} now={now} all={wait} onPress={() => onWaiting(wait[0])} /> : x.body ? <Fold flat id={'home-' + id} head={<Row {...x} />}>{x.body}</Fold> : <Go id={'home-' + id} onPress={onBadges}><Row {...x} /></Go>;
  const swap = (i: number, k: number) => { const a = [...free]; [a[i], a[k]] = [a[k], a[i]]; put(a); }, small = (icon: IconName, label: string, off: boolean, onPress: () => void) => <Press id={label.toLowerCase().replaceAll(' ', '-')} label={label} disabled={off} onPress={onPress} style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: off ? C.field : tint }}><Icon name={icon} size={18} width={2.4} color={off ? C.faint : accent} /></Press>;
  // Before the quit date there is nothing to show for most of them, but they can be arranged already
  const names: Record<PartId, [string, IconName]> = { money: ['Money saved', 'coin'], reward: ['Reward', 'gift'], health: ['Health', 'heart'], badge: ['Next badge', 'medal'], row: ['Days in a row', 'flame'], units: [save.quit === 'vape' ? 'Vapes not used' : 'Cigarettes not smoked', words(save).icon], days: [`${words(save).free} days`, 'sun'], year: ['The first year', 'star'], time: ['Time not spent smoking', 'clock'] }, title = (id: PartId) => of(id)?.name ?? names[id][0], icon = (id: PartId) => of(id)?.icon ?? names[id][1];
  return <>
    {cash ? <Rise i={1}>{cash.body ? <Fold id="home-money" head={<Row {...cash} />} more={<Bar part={cash.part} />}>{cash.body}</Fold> : <Cell><Go id="habits" onPress={onHabits}><Row {...cash} /></Go></Cell>}</Rise> : null}
    {items.length ? <Rise i={2}><Cell style={{ paddingVertical: 4 }}><Sort width={width} onOrder={ids => put([...ids.filter(s => free.includes(s)), ...free.filter(s => !ids.includes(s))])} onDragging={onDragging} items={items.map(({ id, x }, i) => ({ id, node: <>{i ? <View style={{ height: 1, marginHorizontal: 16, backgroundColor: C.line }} /> : null}{row(id, x!)}</> }))} /></Cell></Rise> : null}
    <Rise i={3} style={{ alignItems: 'center' }}><Press id="edit" label="Edit the main page" onPress={() => setEdit(true)} style={{ height: 44, borderRadius: 22, paddingHorizontal: 22, justifyContent: 'center', backgroundColor: C.field }}><T size={15} color={C.quiet}>Edit</T></Press></Rise>
    <Sheet open={edit} onClose={() => setEdit(false)} title="Main page">
      <T size={15} color={C.soft}>Or hold a row on the main page and drag it.</T>
      <View style={{ gap: 10 }}>{(['money', ...free, ...hidden.filter(h => h !== 'money')] as PartId[]).map((id, n) => { const i = n - 1, on = shown.includes(id), name = title(id); return <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Bubble name={icon(id)} size={38} /><T size={16} w="heavy" color={on ? C.ink : C.soft} style={{ flex: 1, marginLeft: 4 }}>{name}</T>
        {on && n ? <>{small('up', `Move ${name} up`, !i, () => swap(i, i - 1))}{small('down', `Move ${name} down`, i === free.length - 1, () => swap(i, i + 1))}</> : null}
        <Press id={'show-' + id} label={`${on ? 'Hide' : 'Show'} ${name}`} selected={on} onPress={() => onArrange(on ? shown.filter(s => s !== id) : n ? [...shown, id] : [id, ...shown])} style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? fill : undefined, borderWidth: on ? 0 : 2, borderColor: C.faint }}>{on ? <Icon name="check" size={19} width={3} color="#fff" /> : null}</Press>
      </View>; })}</View>
      <Button id="done" text="Done" onPress={() => setEdit(false)} />
    </Sheet>
  </>;
});
/** A row that leads to another page. */
const Go = ({ id, onPress, children }: { id: string; onPress: () => void; children: ReactNode }) => { const held = useContext(Held); return <Pressable testID={id} onPress={() => { if (!held.current) onPress(); }} accessibilityRole="button" style={{ paddingHorizontal: 16, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}>{children}</View><Icon name="right" size={20} width={2.2} color={C.faint} /></Pressable>; };
export const Home = ({ save, now, width, height, top, bottom, onDay, onHabits, onSettings, onBadges, onWaiting, onArrange }: { onWaiting: (r: Reward) => void; onSettings: () => void; onBadges: () => void; onArrange: (ids: PartId[]) => void; save: Save; now: number; width: number; /** What is free between the top and the tabs. */ height: number; top: number; bottom: number; onDay: (d: string) => void; onHabits: () => void }) => {
  const today = key(new Date(now)), on = !!save.days[today], ahead = save.since > now, screen = useScreen(), w = width - 40, low = height < 520, minute = Math.max(Math.floor(now / 6e4) * 6e4, Math.min(save.since, now)), [drag, setDrag] = useState(false);
  const pad = low ? 11 : 15, inner = w - pad * 2, free = words(save).free, four = ahead ? cells(save, now).map(c => ({ ...c, n: parts(now, save.since).find(p => p.unit === c.unit)?.n ?? 0 })) : cells(save, now);
  return (
    <ScrollView testID="page" scrollEnabled={!drag} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: top + (low ? 4 : 12), paddingBottom: bottom + 14, paddingHorizontal: 20, gap: low ? 10 : 12 }}>
      <Rise i={-1} style={{ paddingRight: 52 }}><T size={low ? 25 : 32} w="heavy" fixed>{ahead ? `Soon ${free.toLowerCase()}` : free}</T><T exact size={15} color={C.soft} style={{ marginTop: -2 }}>{ahead ? 'From' : 'Since'} {shortDate(key(new Date(save.since)))}{save.beta ? ' · Beta, not your real days' : ''}</T><View style={{ position: 'absolute', right: -2, top: low ? 0 : 4 }}><Press id="settings" label="Settings" onPress={onSettings} style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: C.field }}><Icon name="gear" size={25} color={C.quiet} /></Press></View></Rise>
      <Rise><Cell style={{ padding: pad, gap: low ? 9 : 14, borderRadius: 28 }}>
        <View testID="time" accessibilityLabel={inWords(four)} style={{ flexDirection: 'row', gap: GAP }}>{four.map(c => <Count key={c.unit} {...c} width={(inner - GAP * 3) / 4} height={low ? 76 : 100} />)}</View>
        <Clock save={save} now={now} size={low ? 16 : 20} />
        {ahead ? null : <><Week save={save} today={today} width={inner} onDay={onDay} /><Main free={free} on={on} width={inner} height={low ? 50 : 58} onPress={e => { tick(); if (!on) party({ x: screen.width / 2, y: spot(e, screen).y }, { n: 72, width: w, hard: 1 }); onDay(today); }} /></>}
      </Cell></Rise>
      <More save={save} now={minute} width={w} onHabits={onHabits} onBadges={onBadges} onWaiting={onWaiting} onArrange={onArrange} onDragging={setDrag} />
    </ScrollView>
  );
};
