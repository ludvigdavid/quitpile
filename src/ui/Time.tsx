import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { inWords, word, type Part } from '../engine/time';
import { useStill } from './Drifter';
import { useInset } from './inset';
import { Digits, T } from './parts';
import type { Look } from './looks';

// Measures of Nunito Black in parts of its size, in a line 1.2 high: where the letters stand, how tall and how wide they are.
const BASE = 0.929, TALL = 0.705, WIDE = 0.61, LETTER = 0.6;
/** Where the waves begin for a number of parts. */
export const topsFor = (n: number, height: number, top: number) => Array.from({ length: n - 1 }, (_, i) => Math.round(top * 0.6 + ((height - top * 0.6) * (i + 1)) / n));

/** Fades in once, so nothing just appears when the page opens. */
export const Appear = ({ after, children }: { after: number; children: ReactNode }) => {
  const still = useStill(), v = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 620, delay: after, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, [v, after]);
  return <Animated.View style={{ opacity: v }}>{children}</Animated.View>;
};
const Row = ({ part, i, n, width, height, color }: { color: string; part: Part; i: number; n: number; width: number; height: number }) => {
  const inset = useInset(), still = useStill(), v = useRef(new Animated.Value(still ? 1 : 0)).current, text = String(part.n), name = word(part), tops = [0, ...topsFor(n, height, inset.top), height];
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 620, delay: 260 + i * 130, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, [v, i]);
  const from = tops[i] + (i ? 6 : inset.top * 0.8), to = tops[i + 1] - 4, h = to - from, mid = (from + to) / 2;
  const chars = Math.max(text.length, n === 2 && part.unit !== 'year' ? 1 : 0), stacked = n < 3;
  const size = Math.floor(stacked ? Math.min(h * (n === 1 ? 0.74 : 0.8), ((width - 48) / WIDE) / chars) : Math.min(h * 1.02, (width * 0.5) / (WIDE * chars)));
  const small = Math.floor(stacked ? Math.min(width * (n === 1 ? 0.27 : 0.17), (width - 56) / (name.length * LETTER)) : Math.min(h * 0.24, (width - 62 - size * WIDE * chars) / (name.length * LETTER)));
  const gap = stacked ? small * 0.42 : 0, all = size * TALL + (stacked ? gap + small * TALL : 0), base = mid - all / 2 + size * TALL;
  return (
    <Animated.View style={{ position: 'absolute', left: 0, width, top: 0, height, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [46, 0] }) }] }}>
      <View style={{ position: 'absolute', top: base - size * BASE, left: stacked ? 0 : 22, width: stacked ? width : undefined, alignItems: 'center' }}><Digits text={text} size={size} color={color} /></View>
      <View style={{ position: 'absolute', top: (stacked ? base + gap + small * TALL : base) - small * BASE, left: stacked ? 0 : undefined, right: stacked ? 0 : 26 }}><T size={small} w="heavy" color={color} center={stacked} fixed>{name}</T></View>
    </Animated.View>
  );
};
/** The time in letters as large as the screen allows, one part on each band. */
export const Time = ({ parts, look, width, height, ahead }: { parts: Part[]; look: Look; width: number; height: number; ahead: boolean }) => (
  <View testID="time" accessible accessibilityRole="timer" accessibilityLabel={`${ahead ? 'You quit in' : 'Smoke-free for'} ${inWords(parts)}`} style={{ position: 'absolute', left: 0, top: 0, width, height }}>
    {parts.map((p, i) => <Row key={p.unit + parts.length} part={p} color={look.on[i]} i={i} n={parts.length} width={width} height={height} />)}
  </View>
);
