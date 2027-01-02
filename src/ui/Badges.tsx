import { memo, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { badges, finest, type Badge, type Hard, type Kind } from '../engine/badges';
import { percent } from '../engine/health';
import type { Save } from '../engine/time';
import { due, stand } from '../engine/rewards';
import { words } from '../engine/words';
import { Bar, Cell, Rise, Title } from './Cell';
import { party, useScreen } from './Confetti';
import { Icon } from './icons';
import { Medal } from './Medal';
import { useStill } from './motion';
import { shortDate } from './Month';
import { Button, Link, Press, Sheet, T } from './parts';
import { spot } from './party';
import type { BetaDoors } from '../store';
import { Shared } from './Shared';
import { BadgeReward } from './Rewards';
import { ringing } from './sound';
import { Hop, Ring } from './Waiting';
import { useTaste } from './taste';
import { C } from './theme';

const KINDS: [Kind, string][] = [['time', 'Time'], ['row', 'Days in a row'], ['money', 'Money saved'], ['vapes', 'Vapes not used'], ['cigarettes', 'Cigarettes not smoked'], ['body', 'Your body']];
const One = memo(function One({ b, gift, waits, width, away, onPress, onPlace }: { /** On another phone: how far she has come isn't known here. */ away: boolean; /** Its reward can be opened. */ waits: boolean; /** When it should be seen: tells how far down it is. */ onPlace?: (y: number) => void; b: Badge; /** A reward belongs to it. */ gift: boolean; width: number; onPress: (id: string) => void }) {
  const { accent, fill } = useTaste(), screen = useScreen(), on = !!b.on, size = Math.min(84, width - 14), at = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => { if (!onPlace) return; const id = setTimeout(() => at.current?.measureInWindow((_, y, __, h) => onPlace(Math.max(0, y + h / 2 - screen.height * 0.42))), 480); return () => clearTimeout(id); }, [!!onPlace]); // after the page has come up
  const mark = <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: fill, borderWidth: 2.5, borderColor: C.card, alignItems: 'center', justifyContent: 'center' }}><Icon name="gift" size={15} width={2.3} color="#fff" /></View>;
  return <View ref={at} style={{ width }}><Press id={'badge-' + b.id} label={`${b.name}, ${away ? 'badge' : on ? 'unlocked' : 'locked, ' + percent(b.part)}${waits ? ', open your reward' : gift ? ', with a reward' : ''}`} onPress={e => { if (on && !waits) party(spot(e, screen), { hard: b.hard }); onPress(b.id); }} style={{ alignItems: 'center', paddingVertical: 8, paddingHorizontal: 3, gap: 3 }}>
    <View>{waits ? <Ring size={size} color={accent} /> : null}<Medal kind={b.kind} rank={b.rank} big={b.big} small={b.small} icon={b.icon} on={on} size={size} />{gift ? <View testID={'has-gift-' + b.id} style={{ position: 'absolute', right: -3, top: -3 }}>{waits ? <Hop>{mark}</Hop> : mark}</View> : null}</View><T exact size={14} w="heavy" center color={on ? C.ink : C.soft}>{b.name}</T><T exact size={12.5} center color={on ? accent : C.soft}>{away ? '' : waits ? 'Tap to open' : on ? shortDate(b.on!) : percent(b.part)}</T>
  </Press></View>;
}, (a, b) => a.b.id === b.b.id && a.gift === b.gift && a.away === b.away && a.waits === b.waits && !a.onPlace === !b.onPlace && a.b.on === b.b.on && a.width === b.width && a.b.name === b.b.name && percent(a.b.part) === percent(b.b.part));
/** All badges: unlocked ones in colour with their day, the others grey with how far she has come. */
export const Badges = memo(function Badges({ save: real, put: keep, now, width, beta, onHabits, onOpen, spotlight, onSpotlight }: { /** Opens a reward. */ onOpen: (reward: string) => void; /** The badge to go to. */ spotlight?: string; onSpotlight: (y: number) => void; beta: BetaDoors; save: Save; put: (s: Save) => void; /** In whole minutes. */ now: number; width: number; onHabits: () => void }) {
  const away = !!real.beta && real.who !== 'mine' && !real.locked, save = useMemo(() => (away ? stand(real, now) : real), [away, real, now]), put = (s: Save) => keep(away ? { ...real, hers: s.rewards } : s); // away: written here for her phone
  const { accent } = useTaste(), screen = useScreen(), all = badges(save, now), got = all.filter(b => b.on).length, next = all.find(b => b.kind === 'time' && !b.on), [id, setId] = useState<string>(), [open, setOpen] = useState(false), b = all.find(x => x.id === id), one = Math.floor((width - 40 - 20) / 3), wait = due(save, now), waiting = useRef(wait); waiting.current = wait;
  const show = useRef((i: string) => { const r = waiting.current.find(x => x.badge === i); if (r) { onOpen(r.id); return; } setId(i); setOpen(true); }).current;
  return <>
    <Title>Badges</Title>
    {away ? null : <Rise><Cell style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 }}>{next ? <Medal {...next} on={false} size={82} /> : null}<View style={{ flex: 1, gap: 7 }}><T size={18} w="heavy">{got} of {all.length} unlocked</T>{next ? <><Bar part={next.part} /><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><T size={14} color={C.soft} style={{ flexShrink: 1 }}>Next: {next.name}</T><T size={14} color={accent}>{next.left}</T></View></> : null}</View></Cell></Rise>}
    {save.beta ? <Rise><Shared save={real} view={save} now={now} put={keep} change={put} doors={beta} /></Rise> : null}
    {KINDS.map(([kind, name], i) => { const mine = all.filter(x => x.kind === kind); return mine.length ? <Rise key={kind} i={i + 1}><Cell style={{ paddingHorizontal: 10, paddingTop: 16, paddingBottom: 10, gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 8 }}><T size={18} w="heavy">{name}</T>{away ? null : <T size={15} w="heavy" color={accent}>{mine.filter(x => x.on).length} of {mine.length}</T>}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{mine.map(x => <One key={x.id} b={x} away={away} gift={(!!save.beta || !save.paused) && !!save.rewards?.some(r => r.badge === x.id)} waits={wait.some(r => r.badge === x.id)} onPlace={spotlight === x.id ? onSpotlight : undefined} width={one} onPress={show} />)}</View>
    </Cell></Rise> : null; })}
    {save.habits.length ? null : <Rise i={7}><Cell style={{ padding: 16 }}><T size={16}>{words(save).add} to get badges for money.</T><Link id="habits" text="Add" onPress={onHabits} /></Cell></Rise>}
    <Sheet open={open && !!b} onClose={() => setOpen(false)} title={b?.name ?? ''}>{b ? <>
      <View style={{ alignItems: 'center', paddingVertical: 6 }}><Press id="medal" label={b.name} disabled={!b.on} onPress={e => party(spot(e, screen), { hard: b.hard })}><Medal {...b} on={!!b.on} size={168} /></Press></View>
      <T size={17}>{b.text}</T>
      {away ? null : b.on ? <T size={17} w="heavy" color={accent}>Unlocked {shortDate(b.on)}</T> : <View style={{ gap: 7 }}><Bar part={b.part} /><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T size={15} color={C.soft}>{b.left}</T><T size={15} w="heavy" color={accent}>{percent(b.part)}</T></View></View>}
      <BadgeReward key={b.id + away} save={save} b={b} now={now} put={put} onDone={() => setOpen(false)} />
      <Button id="close" text="Close" onPress={() => setOpen(false)} /></> : null}</Sheet>
  </>;
});
/** Comes up over the bar at the bottom when badges are unlocked, and leaves by itself. */
export const Unlocked = ({ fresh, bottom, onOpen, onGone }: { fresh: Badge[]; bottom: number; onOpen: () => void; onGone: () => void }) => {
  const { accent } = useTaste(), still = useStill(), screen = useScreen(), v = useRef(new Animated.Value(0)).current, spin = useRef(new Animated.Value(still ? 1 : 0)).current, b = finest(fresh), useNativeDriver = Platform.OS !== 'web';
  useEffect(() => {
    // Marking today has just played its trumpet: an equal one is not needed, a bigger one comes after it
    const hard = Math.max(...fresh.map(x => x.hard)) as Hard, left = ringing(), silent = left > 0 && hard < 2;
    party({ x: screen.width / 2, y: screen.height - bottom - 60 }, { n: 72, width: 300, wait: silent ? 250 : Math.max(250, left), hard, silent });
    const go = (toValue: number) => Animated.spring(v, { toValue, speed: 9, bounciness: toValue ? 9 : 0, useNativeDriver }); go(1).start();
    Animated.timing(spin, { toValue: 1, duration: still ? 0 : 1100, delay: still ? 0 : 200, useNativeDriver }).start();
    const id = setTimeout(() => go(0).start(onGone), 6000); return () => clearTimeout(id);
  }, []);
  return (
    <Animated.View style={{ position: 'absolute', left: 20, right: 20, bottom: bottom + 12, zIndex: 4, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }] }}>
      <Pressable testID="unlocked" onPress={onOpen} accessibilityRole="button" accessibilityLabel={`New badge: ${b.name}`} style={{ borderRadius: 24, backgroundColor: C.card, boxShadow: C.lift, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Animated.View style={{ transform: [{ scaleX: spin.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [1, 0, -1, 0, 1] }) }] }}><Medal {...b} on size={70} /></Animated.View>
        <View style={{ flex: 1 }}><T size={14} w="heavy" color={accent}>{fresh.length > 1 ? `${fresh.length} new badges` : 'New badge'}</T><T size={19} w="heavy">{b.name}</T>{b.kind === 'cigarettes' ? <T size={14} color={C.soft}>cigarettes not smoked</T> : b.kind === 'vapes' ? <T size={14} color={C.soft}>not used</T> : b.kind === 'money' ? <T size={14} color={C.soft}>saved</T> : null}</View>
      </Pressable>
    </Animated.View>
  );
};
