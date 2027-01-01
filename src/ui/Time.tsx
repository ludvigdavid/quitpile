import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { inWords, word, type Part } from '../engine/time';
import { useStill } from './Drifter';
import { useInset } from './inset';
import { Digits, T } from './parts';
import { useTaste } from './taste';
import type { Look } from './looks';

/** Where the waves begin for a number of parts. */
export const topsFor = (n: number, height: number, top: number) => Array.from({ length: n - 1 }, (_, i) => Math.round(top * 0.6 + ((height - top * 0.6) * (i + 1)) / n));

/** Fades in once, so nothing just appears when the page opens. */
export const Appear = ({ after, children }: { after: number; children: ReactNode }) => {
  const still = useStill(), v = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 620, delay: after, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, [v, after]);
  return <Animated.View style={{ opacity: v }}>{children}</Animated.View>;
};
const Row = ({ quick, part, i, n, width, height, color }: { /** Another set of parts than a moment ago. */ quick: boolean; color: string; part: Part; i: number; n: number; width: number; height: number }) => {
  const { base: BASE, tall: TALL, wide: WIDE, letter: LETTER } = useTaste().font, inset = useInset(), still = useStill(), v = useRef(new Animated.Value(still ? 1 : 0)).current, text = String(part.n), name = word(part), tops = [0, ...topsFor(n, height, inset.top), height];
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 620, delay: (quick ? 60 : 260) + i * 130, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, [v, i]);
  const grow = useRef(new Animated.Value(1)).current, old = useRef(text);
  useEffect(() => { if (old.current === text) return; old.current = text; if (still || part.unit === 'sec' || part.unit === 'min') return; grow.setValue(1.13); Animated.spring(grow, { toValue: 1, speed: 7, bounciness: 13, useNativeDriver: Platform.OS !== 'web' }).start(); }, [text]);
  const from = tops[i] + (i ? 6 : inset.top * 0.8), to = tops[i + 1] - 4, h = to - from, mid = (from + to) / 2;
  const chars = Math.max(text.length, n === 2 && part.unit !== 'year' ? 1 : 0), stacked = n < 3;
  const size = Math.floor(stacked ? Math.min((h * (n === 1 ? 0.52 : 0.564)) / TALL, ((width - 48) / WIDE) / chars) : Math.min((h * 0.72) / TALL, (width * 0.5) / (WIDE * chars)));
  const small = Math.floor(stacked ? Math.min(width * (n === 1 ? 0.27 : 0.17), (width - 56) / (name.length * LETTER)) : Math.min((h * 0.17) / TALL, (width - 62 - size * WIDE * chars) / (name.length * LETTER)));
  const gap = stacked ? small * 0.42 : 0, all = size * TALL + (stacked ? gap + small * TALL : 0), base = mid - all / 2 + size * TALL;
  return (
    <Animated.View style={{ position: 'absolute', left: 0, width, top: 0, height, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [46, 0] }) }] }}>
      <View style={{ position: 'absolute', top: base - size * BASE, left: stacked ? 0 : 22, width: stacked ? width : undefined, alignItems: 'center' }}><Animated.View style={{ transform: [{ scale: grow }] }}><Digits text={text} size={size} color={color} /></Animated.View></View>
      <View style={{ position: 'absolute', top: (stacked ? base + gap + small * TALL : base) - small * BASE, left: stacked ? 0 : undefined, right: stacked ? 0 : 26 }}><T size={small} w="heavy" color={color} center={stacked} fixed>{name}</T></View>
    </Animated.View>
  );
};
/** The time in letters as large as the screen allows, one part on each band. */
export const Time = ({ parts, look, width, height, ahead }: { parts: Part[]; look: Look; width: number; height: number; ahead: boolean }) => {
  const open = useRef(false); useEffect(() => { open.current = true; }, []);
  return <View testID="time" accessible accessibilityRole="timer" accessibilityLabel={`${ahead ? 'You quit in' : 'Smoke-free for'} ${inWords(parts)}`} style={{ position: 'absolute', left: 0, top: 0, width, height }}>
    {parts.map((p, i) => <Row quick={open.current} key={p.unit + parts.length} part={p} color={look.on[i]} i={i} n={parts.length} width={width} height={height} />)}
  </View>;
};
/** Hours, minutes and seconds, each digit in a place of its own so nothing moves sideways. */
export const Clock = ({ text, what, look, width }: { text: string; what: string; look: Look; width: number }) => {
  const { font } = useTaste(), size = 15 / font.tall;
  return (
    <View testID="clock" accessible accessibilityLabel={`${text} ${what}`} style={{ flexDirection: 'row', width, justifyContent: 'center', alignItems: 'baseline' }}>
      {[...text].map((c, i) => <View key={text.length - i} style={{ width: size * (c === ':' ? 0.34 : font.wide), alignItems: 'center' }}><T size={size} w="heavy" color={look.ink} fixed>{c}</T></View>)}
      <T exact size={15} color={look.soft} style={{ marginLeft: 8 }}>{what}</T>
    </View>
  );
};
