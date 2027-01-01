import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import { useStill } from './Drifter';
import { tick } from './feel';
import type { Look } from './looks';
import { Icon, T } from './parts';

const useNativeDriver = Platform.OS !== 'web';
/** Marks today in the calendar with one tap, and takes it back with another. */
export const Today = ({ look, on, onPress, width }: { look: Look; on: boolean; onPress: () => void; width: number }) => {
  const v = useRef(new Animated.Value(on ? 1 : 0)).current, ring = useRef(new Animated.Value(1)).current, still = useStill(), first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    (on && !still ? Animated.spring(v, { toValue: 1, speed: 11, bounciness: 11, useNativeDriver }) : Animated.timing(v, { toValue: on ? 1 : 0, duration: 220, useNativeDriver })).start();
    if (on && !still) { ring.setValue(0); Animated.timing(ring, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver }).start(); }
  }, [on]);
  const H = 58;
  return (
    <Pressable testID="today" onPress={() => { tick(); onPress(); }} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel="Smoke-free today" style={{ width, height: H }}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width, height: H, borderRadius: H / 2, borderWidth: 3, borderColor: look.accent, opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scaleX: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.09] }) }, { scaleY: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] }) }] }} />
      <View style={{ width, height: H, borderRadius: H / 2, backgroundColor: on ? look.tint : look.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        {on ? <Animated.View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: look.accent, alignItems: 'center', justifyContent: 'center', transform: [{ scale: v }] }}><Icon name="check" size={20} width={3.2} color={look.onAccent} /></Animated.View> : null}
        <T size={19} w="heavy" color={on ? look.ink : look.onAccent}>{on ? 'Marked' : 'Mark today'}</T>
        {on ? <T size={15} color={look.soft} style={{ position: 'absolute', right: 24 }}>Undo</T> : null}
      </View>
    </Pressable>
  );
};
