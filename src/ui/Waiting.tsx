import { useContext, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { nameOf, type Reward } from '../engine/rewards';
import type { Save } from '../engine/time';
import { Bar, Bubble } from './Cell';
import { Icon } from './icons';
import { useStill } from './motion';
import { T } from './parts';
import { Held } from './Sort';
import { C } from './theme';

const useNativeDriver = Platform.OS !== 'web';
/** 0 to 1 and over again, every 2.2 seconds. Stays at 0 when she wants less motion. */
const useBeat = (on = true) => {
  const still = useStill(), v = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (still || !on) { v.setValue(0); return; } const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2200, easing: Easing.linear, useNativeDriver })); a.start(); return () => a.stop(); }, [on]);
  return v;
};
const hop = (v: Animated.Value) => ({ transform: [{ translateY: v.interpolate({ inputRange: [0, 0.08, 0.18, 0.28, 0.35, 0.42, 1], outputRange: [0, 2, -8, 0, -3, 0, 0] }) }, { rotate: v.interpolate({ inputRange: [0, 0.1, 0.18, 0.26, 0.34, 0.42, 1], outputRange: ['0deg', '-9deg', '9deg', '-6deg', '4deg', '0deg', '0deg'] }) }] });
/** Hops now and then. */
export const Hop = ({ children }: { children: ReactNode }) => <Animated.View style={hop(useBeat())}>{children}</Animated.View>;
/** A ring that spreads from a round thing behind it. */
export const Ring = ({ size, color }: { size: number; color: string }) => { const v = useBeat(); return <Animated.View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 4, borderColor: color, opacity: v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0.5, 0.5, 0, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0.85, 0.85, 1.3, 1.3] }) }] }} />; };
/** The row on the counter when a reward is there to be opened: light runs along its bar, and the gift hops. */
export const Waiting = ({ save, now, all, onPress }: { save: Save; now: number; all: Reward[]; onPress: () => void }) => {
  const held = useContext(Held), v = useBeat(), r = all[0];
  return <Pressable testID="home-reward" onPress={() => { if (!held.current) onPress(); }} accessibilityRole="button" style={{ paddingHorizontal: 16, paddingTop: 13, paddingBottom: 15, gap: 11 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Animated.View style={hop(v)}><Bubble name="gift" full size={38} /></Animated.View>
      <View style={{ flex: 1 }}><T size={16} w="heavy">{all.length > 1 ? `${all.length} rewards are waiting` : 'A reward is waiting'}</T><T size={13} color={C.soft}>{r.badge ? `Open it on your badge: ${nameOf(save, r, now)}` : 'Tap to open it'}</T></View>
      <Icon name="right" size={20} width={2.2} color={C.faint} />
    </View>
    <View><Bar part={1} /><View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 4, overflow: 'hidden' }]}><Animated.View style={{ width: '100%', height: 8, transform: [{ translateX: v.interpolate({ inputRange: [0, 0.3, 0.8, 1], outputRange: [-90, -90, 420, 420] }) }] }}><View style={{ width: 54, height: 8, backgroundColor: '#fff', opacity: 0.6, transform: [{ skewX: '-28deg' }] }} /></Animated.View></View></View>
  </Pressable>;
};
