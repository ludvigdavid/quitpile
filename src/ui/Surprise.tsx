import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Badge, Hard } from '../engine/badges';
import { Blur } from './Blur';
import { ConfettiLayer, party, useScreen } from './Confetti';
import { Medal } from './Medal';
import { useStill } from './motion';
import { Button, Link, T } from './parts';
import { BOW, SUN } from './present';
import { sendPicture, snapshot } from './snapshot';
import { ringing } from './sound';
import { useTaste } from './taste';
import { C, mix } from './theme';

const useNativeDriver = Platform.OS !== 'web', BOX = 136, RAYS = 760;
/** The present: a box, and its lid that comes off. */
const Box = ({ lid }: { lid: ComponentProps<typeof Animated.View>['style'] }) => {
  const { fill } = useTaste(), light = mix('#FFFFFF', fill, 0.72), dark = mix('#101828', fill, 0.8);
  return <View style={{ width: BOX, height: BOX }}>
    <Svg width={BOX} height={BOX} viewBox="0 0 120 120"><Rect x={20} y={50} width={80} height={62} rx={11} fill={fill} /><Path d="M20 50H100V60H20Z" fill={dark} opacity={0.55} /><Rect x={51} y={50} width={18} height={62} fill="#fff" opacity={0.92} /></Svg>
    <Animated.View style={[StyleSheet.absoluteFill, lid]}><Svg width={BOX} height={BOX} viewBox="0 0 120 120"><Path d={BOW} fill="none" stroke="#fff" strokeWidth={11} strokeLinejoin="round" /><Path d={BOW} fill="none" stroke={light} strokeWidth={6.5} strokeLinejoin="round" /><Rect x={12} y={32} width={96} height={24} rx={8} fill={light} /><Rect x={51} y={32} width={18} height={24} fill="#fff" opacity={0.92} /></Svg></Animated.View>
  </View>;
};
/** The reward itself: everything behind it blurs, a present drops in and shakes, and out comes a card that floats. With confetti and a trumpet. */
export const Surprise = ({ open, text, line, badge, hard, share, onClose }: { open: boolean; text: string; /** What it is for. */ line: string; badge?: Badge; hard: Hard; /** With a button that sends a picture of it. */ share?: boolean; onClose: () => void }) => {
  const screen = useScreen(), still = useStill(), look = useTaste(), { accent, fill } = look, [picture, setPicture] = useState<Blob>(), [there, setThere] = useState(false), [out, setOut] = useState(false), [high, setHigh] = useState(260), of = () => useRef(new Animated.Value(0)).current;
  const back = of(), drop = of(), shake = of(), burst = of(), float = of(), spin = of(), width = Math.min(330, screen.width - 48);
  useEffect(() => { if (open) setThere(true); }, [open]);
  useEffect(() => {
    if (!there) return;
    if (!open) { Animated.timing(back, { toValue: 0, duration: still ? 0 : 220, useNativeDriver }).start(({ finished }) => { if (finished) setThere(false); }); return; }
    const wait = Math.max(still ? 350 : 1250, ringing()), loops: Animated.CompositeAnimation[] = [], loop = (v: Animated.Value, duration: number, turn?: boolean) => { const go = (toValue: number) => Animated.timing(v, { toValue, duration, easing: turn ? Easing.linear : Easing.inOut(Easing.sin), useNativeDriver }), a = Animated.loop(turn ? go(1) : Animated.sequence([go(1), go(0)])); loops.push(a); a.start(); };
    setOut(still); for (const v of [drop, shake, burst, float, spin]) v.setValue(0); if (still) { drop.setValue(1); burst.setValue(1); }
    Animated.timing(back, { toValue: 1, duration: still ? 0 : 260, useNativeDriver }).start();
    party({ x: screen.width / 2, y: screen.height * 0.42 }, { n: 85, width: 120, wait, hard });
    if (!still) { Animated.spring(drop, { toValue: 1, speed: 7, bounciness: 13, useNativeDriver }).start(); loop(spin, 26000, true); loop(float, 2100); }
    const a = setTimeout(() => { if (!still) Animated.timing(shake, { toValue: 1, duration: wait - 480, easing: Easing.linear, useNativeDriver }).start(); }, 480), b = setTimeout(() => { setOut(true); if (!still) Animated.spring(burst, { toValue: 1, speed: 9, bounciness: 12, useNativeDriver }).start(); }, wait);
    return () => { clearTimeout(a); clearTimeout(b); loops.forEach(l => l.stop()); };
  }, [there, open]);
  // Made beforehand: a phone only opens its share sheet straight after a press
  useEffect(() => { setPicture(undefined); if (!out || !open || !share || !snapshot) return; let gone = false; snapshot({ text, line, badge }, look).then(b => { if (!gone) setPicture(b); }, () => {}); return () => { gone = true; }; }, [out, open, share]);
  const go = (v: Animated.Value, a: number | string, b: number | string) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] as number[] }), wiggle = Array.from({ length: 11 }, (_, i) => (i && i < 10 ? `${(i % 2 ? 1 : -1) * (3 + i * 0.9)}deg` : '0deg')), close = () => { if (out) onClose(); };
  return <Modal visible={there} transparent animationType="none" onRequestClose={close}>
    <Blur part={back} />
    <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close" />
    <Animated.View pointerEvents="box-none" style={{ flex: 1, alignItems: 'center', justifyContent: 'center', opacity: back }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', width: RAYS, height: RAYS, opacity: burst.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1], extrapolate: 'clamp' }), transform: [{ rotate: go(spin, '0deg', '360deg') }, { scale: go(burst, 0.5, 1) }] }}><Svg width={RAYS} height={RAYS} viewBox="0 0 100 100"><Defs><RadialGradient id="ray" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse"><Stop offset="0.1" stopColor={accent} stopOpacity={0.5} /><Stop offset="1" stopColor={accent} stopOpacity={0} /></RadialGradient></Defs><Path d={SUN} fill="url(#ray)" /></Svg></Animated.View>
      <Animated.View pointerEvents="box-none" style={{ width, alignItems: 'center', transform: [{ translateY: go(float, 7, -9) }, { rotate: go(float, '-1.1deg', '1.1deg') }] }}>
        <Animated.View pointerEvents="none" style={{ zIndex: 2, marginBottom: -52, transform: [{ translateY: Animated.add(go(drop, -screen.height * 0.6, 0), go(burst, high / 2 - 26, 0)) }, { scale: go(burst, 1.25, 1) }, { rotate: shake.interpolate({ inputRange: wiggle.map((_, i) => i / 10), outputRange: wiggle }) }] }}>
          <Box lid={{ transform: [{ translateX: go(burst, 0, 20) }, { translateY: go(burst, 0, -21) }, { rotate: go(burst, '0deg', '17deg') }] }} />
        </Animated.View>
        <Animated.View testID={out ? 'gift' : undefined} accessibilityViewIsModal aria-hidden={!out} onLayout={e => setHigh(e.nativeEvent.layout.height)} style={{ width: '100%', borderRadius: 34, backgroundColor: C.sheet, boxShadow: `0px 18px 50px ${fill}59, ${C.lift}`, paddingTop: 66, paddingHorizontal: 22, paddingBottom: 22, gap: 16, opacity: burst.interpolate({ inputRange: [0, 0.35], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: go(burst, 0.45, 1) }] }}>
          <View style={{ gap: 3 }}><T size={16} w="heavy" color={accent} center>Your reward</T><T size={30} w="heavy" center>{text}</T></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>{badge ? <Medal {...badge} on size={46} /> : null}<T size={16} color={C.soft} center style={{ flexShrink: 1 }}>{line}</T></View>
          {share && snapshot ? <View style={{ gap: 4, marginBottom: -10 }}><Button id="gift-send" text="Send as a picture" disabled={!picture} onPress={() => { if (picture) sendPicture(picture); }} /><Link id="gift-close" text="Close" onPress={close} /></View> : <Button id="gift-close" text="Close" disabled={!out} onPress={close} />}
        </Animated.View>
      </Animated.View>
    </Animated.View>
    <ConfettiLayer />
  </Modal>;
};
