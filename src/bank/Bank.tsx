import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { Animated, AppState, Easing, Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { feel } from '../native/feel';
import { C } from '../ui/theme';
import { Flow } from './flow';
import pig from './pig.json';
import { useSurface } from './surface';

/** drop: a coin for each value, and onValue is called with it as the coin goes in. */
export type BankHandle = { drop(values: number[], delay?: number): void; leave(n: number): void; confetti(x: number, y: number): void };
type Props = { width: number; height: number; /** The free room between the texts and the button. */ top: number; floor: number; active: boolean; sound: boolean; haptics: boolean; full: boolean; /** The blush circle behind it. */ disc?: boolean; onValue: (value: number, last: boolean, gap: number) => void };
const useNativeDriver = Platform.OS !== 'web';

/** The piggy bank in the middle, with the coins drawn over the whole screen without catching touches. */
export const Bank = forwardRef<BankHandle, Props>(function Bank({ width, height, top, floor, active, sound, haptics, full, disc: circle = true, onValue }, ref) {
  const { ready, draw, view } = useSurface(width, height);
  const room = floor - top, w = Math.min(width * 0.66, 300, (room * 0.78) / pig.ratio), h = w * pig.ratio, left = (width - w) / 2, y = top + (room - h) * 0.56;
  const flow = useMemo(() => new Flow({ x: left + w * pig.slotX, y: y + h * pig.slotY }, w * 0.064), [left, w, y, h]);
  const press = useRef(new Animated.Value(0)).current, shake = useRef(new Animated.Value(0)).current;
  const now = useRef({ sound, haptics, onValue }); now.current = { sound, haptics, onValue };
  const wake = useRef(() => {});

  useImperativeHandle(ref, () => ({
    drop: (v, d = 0) => { flow.drop(v, d); wake.current(); },
    leave: n => { flow.leave(n); wake.current(); },
    confetti: (x, y) => { flow.confetti(x, y); wake.current(); },
  }), [flow]);

  useEffect(() => {
    flow.onIn = (value, last, gap) => {
      feel.coin(last, now.current);
      press.stopAnimation(); press.setValue(last ? 1.9 : 1);
      (last ? Animated.spring(press, { toValue: 0, speed: 16, bounciness: 16, useNativeDriver }) : Animated.timing(press, { toValue: 0, duration: 170, easing: Easing.out(Easing.quad), useNativeDriver })).start();
      if (value !== null) now.current.onValue(value, last, gap);
    };
    flow.onOut = () => feel.coin(false, now.current);
  }, [flow, press]);

  // Runs only while something moves, so a resting screen costs no battery.
  useEffect(() => {
    if (!ready || !active) return;
    let id = 0, prev = 0;
    const frame = (t: number) => {
      flow.advance(prev ? Math.min(50, t - prev) : 16.7); prev = t; draw(flow);
      id = flow.busy ? requestAnimationFrame(frame) : 0;
    };
    const go = () => { if (!id) { prev = 0; id = requestAnimationFrame(frame); } };
    wake.current = go; go();
    const sub = AppState.addEventListener('change', s => { if (s === 'active') go(); });
    return () => { wake.current = () => {}; sub.remove(); cancelAnimationFrame(id); flow.clear(); draw(flow); };
  }, [flow, ready, draw, active]);

  const rattle = () => {
    if (full) feel.rattle({ sound, haptics });
    shake.setValue(0); Animated.timing(shake, { toValue: 1, duration: 460, easing: Easing.out(Easing.quad), useNativeDriver }).start();
  };
  const move = { transformOrigin: '50% 92%', transform: [
    { rotate: shake.interpolate({ inputRange: [0, 0.12, 0.3, 0.48, 0.66, 0.84, 1], outputRange: ['0deg', '-4deg', '3.6deg', '-2.6deg', '1.6deg', '-0.7deg', '0deg'] }) },
    { scaleX: press.interpolate({ inputRange: [-1, 1], outputRange: [0.988, 1.012] }) }, { scaleY: press.interpolate({ inputRange: [-1, 1], outputRange: [1.02, 0.98] }) },
  ] };
  const [fx, fy, fw, fh] = pig.front.map(v => v * w), disc = Math.min(width * 0.98, room * 1.02);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {circle ? <View pointerEvents="none" style={{ position: 'absolute', left: (width - disc) / 2, top: y + h * 0.5 - disc / 2, width: disc, height: disc, borderRadius: disc / 2, backgroundColor: C.blush }} /> : null}
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left, top: y, width: w, height: h }, move]}><Image source={require('../../assets/pig.png')} style={{ width: w, height: h }} /></Animated.View>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">{view}</View>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left, top: y, width: w, height: h }, move]}><Image source={require('../../assets/pig-front.png')} style={{ position: 'absolute', left: fx, top: fy, width: fw, height: fh }} /></Animated.View>
      <Pressable testID="pig" accessibilityRole="button" accessibilityLabel="Your piggy bank. Tap to shake it." onPressIn={rattle} disabled={!active} style={{ position: 'absolute', left: left + w * 0.08, top: y + h * 0.1, width: w * 0.84, height: h * 0.85 }} />
    </View>
  );
});
