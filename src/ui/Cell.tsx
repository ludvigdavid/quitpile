import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { party, useScreen } from './Confetti';
import { Icon, type IconName } from './icons';
import { useStill } from './motion';
import { T } from './parts';
import { spot } from './party';
import { Held } from './Sort';
import { useTaste } from './taste';
import { C } from './theme';

const useNativeDriver = Platform.OS !== 'web';
/** A white cell with a soft shadow; lighter than the page in the dark. */
export const Cell = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ backgroundColor: C.card, borderRadius: 24, boxShadow: C.shadow }, style]}>{children}</View>;
/** Comes up into its place, one after another: everything on a page does, the title first (-1). */
export const Rise = ({ i = 0, children, style }: { i?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) => {
  const still = useStill(), v = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 420, delay: Math.min(i + 1, 10) * 45, easing: Easing.out(Easing.cubic), useNativeDriver }).start(); }, [v]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }]}>{children}</Animated.View>;
};
export const Bubble = ({ name, full, size = 42 }: { name: IconName; /** In the accent colour: accomplished. */ full?: boolean; size?: number }) => {
  const { accent, fill, tint } = useTaste();
  return <View style={{ width: size, height: size, borderRadius: size * 0.34, backgroundColor: full ? fill : tint, alignItems: 'center', justifyContent: 'center' }}><Icon name={name} size={size * 0.56} color={full ? '#fff' : accent} /></View>;
};
/** Fills up to part when it is first shown. */
export const Bar = ({ part }: { part: number }) => {
  const { accent, tint } = useTaste(), still = useStill(), v = useRef(new Animated.Value(still ? part : 0)).current, [w, setW] = useState(0);
  useEffect(() => { Animated.timing(v, { toValue: part, duration: still ? 0 : 900, delay: still ? 0 : 150, easing: Easing.out(Easing.cubic), useNativeDriver }).start(); }, [part]);
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: 8, borderRadius: 4, backgroundColor: tint, overflow: 'hidden' }}>
      <Animated.View style={{ position: 'absolute', left: -w, top: 0, width: w, height: 8, borderRadius: 4, backgroundColor: accent, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [part > 0 ? 8 : 0, w || 1] }) }] }} />
    </View>
  );
};
/** A cell that opens when it is tapped. Its content is only made while it is open. */
export const Fold = ({ id, head, children, start, more, cheer, flat }: { id: string; /** Always shown under the head, and part of what opens it. */ more?: ReactNode; head: ReactNode; children: ReactNode; start?: boolean; /** Confetti when it is opened: it is accomplished. */ cheer?: boolean; /** A row in a cell that is there already. */ flat?: boolean }) => {
  const { accent } = useTaste(), still = useStill(), held = useContext(Held), screen = useScreen(), [open, setOpen] = useState(!!start), [there, setThere] = useState(!!start), [high, setHigh] = useState(0), v = useRef(new Animated.Value(start ? 1 : 0)).current;
  useEffect(() => { if (open) setThere(true); if (open && !high) return; Animated.timing(v, { toValue: open ? 1 : 0, duration: still ? 0 : 280, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(({ finished }) => { if (finished && !open) { setThere(false); setHigh(0); } }); }, [open, high > 0]);
  const all = <>
      <Pressable testID={id} onPress={e => { if (held.current) return; if (cheer && !open) party(spot(e, screen), { n: 44 }); setOpen(!open); }} accessibilityRole="button" accessibilityState={{ expanded: open }} style={{ paddingHorizontal: 16, paddingVertical: flat ? 11 : 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}>{head}</View>
        <Animated.View style={{ transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}><Icon name="down" size={20} width={2.2} color={open ? accent : C.faint} /></Animated.View></View>
        {more}
      </Pressable>
      {there ? <Animated.View style={{ overflow: 'hidden', opacity: v, height: v.interpolate({ inputRange: [0, 1], outputRange: [0, high] }) }}>
        <View onLayout={e => setHigh(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, paddingHorizontal: 16, paddingBottom: 18, gap: 12 }}>{children}</View>
      </Animated.View> : null}
  </>;
  return flat ? <View>{all}</View> : <Cell>{all}</Cell>;
};
/** A name and its value on a line. */
export const Line = ({ name, value }: { name: string; value: string }) => {
  const { accent } = useTaste();
  return <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><T size={16} color={C.soft} style={{ flexShrink: 1 }}>{name}</T><T size={16} w="heavy" color={accent} style={{ flexShrink: 1, textAlign: 'right' }}>{value}</T></View>;
};
export const Title = ({ children, before }: { children: string; before?: ReactNode }) => <Rise i={-1} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>{before}<T size={32} w="heavy" fixed style={{ marginBottom: 2 }}>{children}</T></Rise>;
