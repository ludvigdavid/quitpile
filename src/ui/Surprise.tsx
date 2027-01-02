import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Badge, Hard } from '../engine/badges';
import { itemsOf, timeOf } from '../engine/items';
import { Blur } from './Blur';
import { ConfettiLayer, party, useScreen } from './Confetti';
import { Medal } from './Medal';
import { useStill } from './motion';
import { Button, Link, T } from './parts';
import { present, STREAKS, SUN } from './present';
import { sendPicture, snapshot } from './snapshot';
import { ringing } from './sound';
import { useTaste } from './taste';
import { C, mix } from './theme';

const useNativeDriver = Platform.OS !== 'web', BOX = 136, RAYS = 760, BANG = 620, FUSE = 640;
/** The present: a box, and its lid that comes off. */
const Box = ({ lid }: { lid: ComponentProps<typeof Animated.View>['style'] }) => {
  const { fill } = useTaste(), { box, lid: top } = present(fill), draw = (all: typeof box) => <Svg width={BOX} height={BOX} viewBox="0 0 120 120">{all.map(p => <Path key={p.d} d={p.d} fill={p.color} />)}</Svg>;
  return <View style={{ width: BOX, height: BOX }}>{draw(box)}<Animated.View style={[StyleSheet.absoluteFill, lid]}>{draw(top)}</Animated.View></View>;
};
/** The reward itself: everything behind it blurs, a present drops in and shakes, and out comes a card that floats. With confetti and a trumpet. */
export const Surprise = ({ open, text, line, badge, hard, share, tap, onClose }: { open: boolean; text: string; /** What it is for. */ line: string; badge?: Badge; hard: Hard; /** With a button that sends a picture of it. */ share?: boolean; /** The present stays closed until she taps it, and then it bursts. */ tap?: boolean; onClose: () => void }) => {
  const screen = useScreen(), still = useStill(), look = useTaste(), { accent, fill } = look, [picture, setPicture] = useState<Blob>(), [there, setThere] = useState(false), [out, setOut] = useState(false), [high, setHigh] = useState(260), [shut, setShut] = useState(false), timers = useRef<ReturnType<typeof setTimeout>[]>([]), of = () => useRef(new Animated.Value(0)).current;
  const back = of(), drop = of(), shake = of(), burst = of(), float = of(), spin = of(), boom = of(), nudge = of(), width = Math.min(330, screen.width - 48), items = itemsOf(text);
  useEffect(() => { if (open) setThere(true); }, [open]);
  useEffect(() => {
    if (!there) return;
    if (!open) { Animated.timing(back, { toValue: 0, duration: still ? 0 : 220, useNativeDriver }).start(({ finished }) => { if (finished) setThere(false); }); return; }
    const wait = tap ? 0 : Math.max(still ? 350 : 1250, ringing()), loops: Animated.CompositeAnimation[] = [], loop = (v: Animated.Value, duration: number, turn?: boolean) => { const go = (toValue: number) => Animated.timing(v, { toValue, duration, easing: turn ? Easing.linear : Easing.inOut(Easing.sin), useNativeDriver }), a = Animated.loop(turn ? go(1) : Animated.sequence([go(1), go(0)])); loops.push(a); a.start(); };
    setOut(still && !tap); setShut(false); for (const v of [drop, shake, burst, float, spin, boom, nudge]) v.setValue(0); if (still) { drop.setValue(1); if (!tap) burst.setValue(1); }
    Animated.timing(back, { toValue: 1, duration: still ? 0 : 260, useNativeDriver }).start();
    if (!tap) party({ x: screen.width / 2, y: screen.height * 0.42 }, { n: 85, width: 120, wait, hard });
    if (!still) { Animated.spring(drop, { toValue: 1, speed: 7, bounciness: 13, useNativeDriver }).start(); loop(spin, 26000, true); loop(float, 2100); }
    if (tap) { // a moment first, so a press that was meant for something else doesn't open it
      const a = setTimeout(() => setShut(true), still ? 300 : 650); if (!still) { const l = Animated.loop(Animated.sequence([Animated.delay(1300), Animated.timing(nudge, { toValue: 1, duration: 800, easing: Easing.linear, useNativeDriver }), Animated.timing(nudge, { toValue: 0, duration: 0, useNativeDriver })])); loops.push(l); l.start(); }
      return () => { clearTimeout(a); timers.current.forEach(clearTimeout); loops.forEach(l => l.stop()); };
    }
    const a = setTimeout(() => { if (!still) Animated.timing(shake, { toValue: 1, duration: wait - 480, easing: Easing.linear, useNativeDriver }).start(); }, 480), b = setTimeout(() => { setOut(true); if (!still) Animated.spring(burst, { toValue: 1, speed: 9, bounciness: 12, useNativeDriver }).start(); }, wait);
    return () => { clearTimeout(a); clearTimeout(b); loops.forEach(l => l.stop()); };
  }, [there, open]);
  const unwrap = () => {
    if (!shut) return; setShut(false); const wait = still ? 0 : Math.max(FUSE, ringing());
    party({ x: screen.width / 2, y: screen.height / 2 }, { n: 130, wait, hard, paper: [fill, mix('#FFFFFF', fill, 0.72), mix('#101828', fill, 0.8), '#FFFFFF'] });
    if (still) { setOut(true); Animated.timing(burst, { toValue: 1, duration: 200, useNativeDriver }).start(); return; }
    Animated.timing(shake, { toValue: 1, duration: wait, easing: Easing.linear, useNativeDriver }).start();
    timers.current = [setTimeout(() => { setOut(true); Animated.timing(boom, { toValue: 1, duration: BANG, easing: Easing.out(Easing.quad), useNativeDriver }).start(); Animated.spring(burst, { toValue: 1, speed: 11, bounciness: 13, useNativeDriver }).start(); }, wait)];
  };
  // Made beforehand: a phone only opens its share sheet straight after a press
  useEffect(() => { setPicture(undefined); if (!out || !open || !share || !snapshot) return; let gone = false; snapshot({ text, line, badge }, look).then(b => { if (!gone) setPicture(b); }, () => {}); return () => { gone = true; }; }, [out, open, share]);
  const go = (v: Animated.Value, a: number | string, b: number | string) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] as number[] }), wiggle = Array.from({ length: 11 }, (_, i) => (i && i < 10 ? `${(i % 2 ? 1 : -1) * (3 + i * 0.9)}deg` : '0deg')), close = () => { if (out) onClose(); };
  const over = (...at: [number, number | string][]) => boom.interpolate({ inputRange: at.map(a => a[0]), outputRange: at.map(a => a[1]) as number[], extrapolate: 'clamp' }), middle = (size: number) => ({ position: 'absolute' as const, width: size, height: size }), swell = tap && !still ? shake.interpolate({ inputRange: [0, 0.8, 0.9, 1], outputRange: [1, 1.2, 0.86, 1.3] }) : 1;
  return <Modal visible={there} transparent animationType="none" onRequestClose={close}>
    <Blur part={back} />
    <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close" />
    <Animated.View pointerEvents="box-none" style={{ flex: 1, alignItems: 'center', justifyContent: 'center', opacity: back }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', width: RAYS, height: RAYS, opacity: burst.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1], extrapolate: 'clamp' }), transform: [{ rotate: go(spin, '0deg', '360deg') }, { scale: go(burst, 0.5, 1) }] }}><Svg width={RAYS} height={RAYS} viewBox="0 0 100 100"><Defs><RadialGradient id="ray" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse"><Stop offset="0.1" stopColor={accent} stopOpacity={0.5} /><Stop offset="1" stopColor={accent} stopOpacity={0} /></RadialGradient></Defs><Path d={SUN} fill="url(#ray)" /></Svg></Animated.View>
      {tap && !still ? <>
        {[0, 0.12].map(late => <Animated.View key={late} pointerEvents="none" style={{ ...middle(200), borderRadius: 100, borderWidth: late ? 5 : 12, borderColor: late ? '#fff' : accent, opacity: over([late, 0], [late + 0.01, 0.9], [late + 0.8, 0]), transform: [{ scale: over([late, 0.3], [1, late ? 3.1 : 4.2]) }] }} />)}
        <Animated.View pointerEvents="none" style={{ ...middle(620), opacity: over([0, 0], [0.01, 1], [0.45, 1], [0.95, 0]), transform: [{ scale: over([0, 0.2], [1, 1.35]) }] }}><Svg width={620} height={620} viewBox="0 0 100 100"><Path d={STREAKS} fill={accent} /></Svg></Animated.View>
        <Animated.View pointerEvents="none" style={{ ...middle(460), opacity: over([0, 0], [0.01, 1], [0.3, 1], [0.9, 0]), transform: [{ scale: over([0, 0.25], [0.5, 1.7], [1, 2]) }] }}><Svg width={460} height={460} viewBox="0 0 100 100"><Defs><RadialGradient id="flash" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse"><Stop offset="0.25" stopColor="#fff" stopOpacity={1} /><Stop offset="0.6" stopColor={mix('#FFFFFF', fill, 0.35)} stopOpacity={0.75} /><Stop offset="1" stopColor={fill} stopOpacity={0} /></RadialGradient></Defs><Rect width={100} height={100} fill="url(#flash)" /></Svg></Animated.View>
      </> : null}
      <Animated.View pointerEvents="box-none" style={{ width, alignItems: 'center', transform: [{ translateX: over([0, 0], [0.12, -10], [0.24, 9], [0.36, -6], [0.5, 4], [0.65, 0]) }, { translateY: go(float, 7, -9) }, { rotate: go(float, '-1.1deg', '1.1deg') }] }}>
        <Animated.View pointerEvents="none" style={{ zIndex: 2, marginBottom: -52, transform: [{ translateY: Animated.add(go(drop, -screen.height * 0.6, 0), go(burst, high / 2 - 26, 0)) }, { translateY: nudge.interpolate({ inputRange: [0, 0.15, 0.4, 0.55, 0.7, 1], outputRange: [0, 5, -20, 0, -6, 0] }) }, { rotate: nudge.interpolate({ inputRange: [0, 0.25, 0.4, 0.55, 0.7, 1], outputRange: ['0deg', '-7deg', '7deg', '-5deg', '3deg', '0deg'] }) }, { scale: go(burst, 1.25, 1) }, { scale: out ? 1 : swell }, { rotate: shake.interpolate({ inputRange: wiggle.map((_, i) => i / 10), outputRange: wiggle }) }] }}>
          <Box lid={{ transform: [{ translateX: go(burst, 0, 20) }, { translateY: go(burst, 0, -21) }, { translateY: over([0, 0], [0.4, -170], [1, 0]) }, { rotate: go(burst, '0deg', '17deg') }, { rotate: over([0, '0deg'], [1, '360deg']) }] }} />
        </Animated.View>
        {tap ? <Animated.View pointerEvents="none" aria-hidden style={{ position: 'absolute', zIndex: 2, top: high / 2 + 138, left: -20, right: -20, gap: 2, opacity: shut ? 1 : 0 }}><T size={26} w="heavy" center>A reward for you</T><T size={18} w="heavy" color={accent} center>Tap to open</T></Animated.View> : null}
        <Animated.View pointerEvents={tap && !out ? 'none' : 'auto'} testID={out ? 'gift' : undefined} accessibilityViewIsModal aria-hidden={!out} onLayout={e => setHigh(e.nativeEvent.layout.height)} style={{ width: '100%', borderRadius: 34, backgroundColor: C.sheet, boxShadow: `0px 18px 50px ${fill}59, ${C.lift}`, paddingTop: 66, paddingHorizontal: 22, paddingBottom: 22, gap: 16, opacity: burst.interpolate({ inputRange: [0, 0.35], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: go(burst, 0.45, 1) }] }}>
          {items.length > 1 ? <View style={{ gap: 4 }}><T size={16} w="heavy" color={accent} center>Your rewards</T>{items.map((x, i) => <View key={i} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: items.length > 4 ? 4 : 7, borderTopWidth: i ? 1 : 0, borderColor: C.line }}><T size={items.length > 4 ? 18 : 21} w="heavy" style={{ flexShrink: 1 }}>{x.what}</T>{timeOf(x) ? <T size={16} w="heavy" color={accent} style={{ flexShrink: 0 }}>{timeOf(x)}</T> : null}</View>)}</View>
            : <View style={{ gap: 3 }}><T size={16} w="heavy" color={accent} center>Your reward</T><T size={30} w="heavy" center>{items[0].what}</T>{timeOf(items[0]) ? <T size={20} w="heavy" color={accent} center>{timeOf(items[0])}</T> : null}</View>}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>{badge ? <Medal {...badge} on size={46} /> : null}<T size={16} color={C.soft} center style={{ flexShrink: 1 }}>{line}</T></View>
          {share && snapshot ? <View style={{ gap: 4, marginBottom: -10 }}><Button id="gift-send" text="Send as a picture" disabled={!picture} onPress={() => { if (picture) sendPicture(picture); }} /><Link id="gift-close" text="Close" onPress={close} /></View> : <Button id="gift-close" text="Close" disabled={!out} onPress={close} />}
        </Animated.View>
      </Animated.View>
    </Animated.View>
    {shut ? <Pressable testID="gift-open" accessibilityRole="button" accessibilityLabel="Open your reward" style={StyleSheet.absoluteFill} onPress={unwrap} /> : null}
    <ConfettiLayer />
  </Modal>;
};
