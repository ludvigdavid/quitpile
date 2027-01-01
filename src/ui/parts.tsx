import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { C, F } from './theme';

const native = Platform.OS !== 'web';
export const T = ({ children, size = 16, w = 'body', color = C.ink, center, style }: { children: ReactNode; size?: number; w?: keyof typeof F; color?: string; center?: boolean; style?: StyleProp<TextStyle> }) => (
  <Text maxFontSizeMultiplier={1.25} style={[{ fontFamily: F[w], fontSize: size, lineHeight: size * 1.3, color, textAlign: center ? 'center' : 'auto' }, style]}>{children}</Text>
);

/** A number where only the digits that changed roll to their new value. */
export const Digits = ({ text, size, color = C.ink, ms = 520 }: { text: string; size: number; color?: string; /** 0: changes at once. */ ms?: number }) => {
  const chars = [...text];
  return (
    <View style={{ flexDirection: 'row' }} accessible accessibilityLabel={text}>
      {chars.map((c, i) => <Digit key={chars.length - i} c={c} size={size} color={color} ms={ms} />)}
    </View>
  );
};
const Digit = ({ c, size, color, ms }: { c: string; size: number; color: string; ms: number }) => {
  const [pair, setPair] = useState({ now: c, before: '' });
  const v = useRef(new Animated.Value(1)).current;
  if (pair.now !== c) setPair({ now: c, before: ms ? pair.now : '' });
  useEffect(() => {
    if (!pair.before) { v.stopAnimation(); v.setValue(1); return; }
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, [pair, v]); // ms belongs to the change, it doesn't start one
  const st = { fontFamily: F.heavy, fontSize: size, lineHeight: size * 1.2, color, fontVariant: ['tabular-nums' as const] };
  return (
    <View style={{ overflow: 'hidden', height: size * 1.2 }}>
      <Animated.Text maxFontSizeMultiplier={1} style={[st, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [size * 1.2, 0] }) }] }]}>{pair.now}</Animated.Text>
      {pair.before ? <Animated.Text maxFontSizeMultiplier={1} style={[st, { position: 'absolute', left: 0, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 1.2] }) }] }]}>{pair.before}</Animated.Text> : null}
    </View>
  );
};

export const Press = ({ children, onPress, style, label, disabled, selected, id }: { children: ReactNode; onPress: () => void; style?: StyleProp<ViewStyle>; label?: string; disabled?: boolean; selected?: boolean; id?: string }) => {
  const v = useRef(new Animated.Value(1)).current;
  const to = (x: number) => Animated.spring(v, { toValue: x, useNativeDriver: native, speed: 40, bounciness: 8 }).start();
  return (
    <Pressable onPress={onPress} disabled={disabled} testID={id} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled, selected }} onPressIn={() => to(0.96)} onPressOut={() => to(1)}>
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
};
export const Button = ({ text, onPress, quiet, disabled, id, style }: { text: string; onPress: () => void; quiet?: boolean; disabled?: boolean; id?: string; style?: StyleProp<ViewStyle> }) => (
  <Press onPress={onPress} disabled={disabled} id={id} style={[s.button, quiet && { backgroundColor: C.blush }, disabled && { backgroundColor: C.line }, style]}>
    <T size={18} w="heavy" color={disabled ? C.soft : quiet ? C.berry : '#fff'} center>{text}</T>
  </Press>
);
export const Link = ({ text, onPress, id }: { text: string; onPress: () => void; id?: string }) => (
  <Pressable onPress={onPress} testID={id} accessibilityRole="button" hitSlop={8} style={{ paddingVertical: 10, paddingHorizontal: 14, alignSelf: 'center' }}><T size={15} w="bold" color={C.soft}>{text}</T></Pressable>
);
export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[s.card, style]}>{children}</View>;
export const Page = ({ title, children }: { title: string; children: ReactNode }) => {
  const i = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: i.top + 18, paddingBottom: 36, gap: 16 }} showsVerticalScrollIndicator={false}>
      <T size={32} w="heavy">{title}</T>{children}
    </ScrollView>
  );
};
export const Bar = ({ part }: { part: number }) => (
  <View style={{ height: 12, borderRadius: 6, backgroundColor: C.blush, overflow: 'hidden' }}><View style={{ width: `${Math.max(part > 0 ? 4 : 0, Math.min(100, part * 100))}%`, height: 12, borderRadius: 6, backgroundColor: C.gold }} /></View>
);

export const Sheet = ({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) => {
  const i = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(61,36,49,.35)' }]} onPress={onClose} accessibilityLabel="Close" />
        <View style={[s.sheet, { paddingBottom: i.bottom + 20 }]}><T size={22} w="heavy">{title}</T>{children}</View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

/** Minus and plus around a number that can also be typed. */
export const Stepper = ({ value, onChange, min = 1, max = 99, id, show }: { value: number; onChange: (n: number) => void; min?: number; max?: number; id?: string; show?: (n: number) => string }) => {
  const [text, setText] = useState<string | null>(null);
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const key = (sign: string, d: number) => (
    <Press onPress={() => { setText(null); onChange(clamp(value + d)); }} label={sign === '+' ? 'More' : 'Fewer'} id={id && id + sign} style={s.round}><T size={30} w="bold" color={C.berry} center style={{ lineHeight: 36 }}>{sign}</T></Press>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      {key('−', -1)}
      {show ? <T size={44} w="heavy" center style={{ minWidth: 100 }}>{show(value)}</T> : (
        <TextInput testID={id} value={text ?? String(value)} inputMode="numeric" selectTextOnFocus maxLength={3} style={[s.big, { width: 110 }]} accessibilityLabel="Number"
          onChangeText={t => { const d = t.replace(/\D/g, ''); setText(d); if (d && Number(d) >= min) onChange(clamp(Number(d))); }} onBlur={() => setText(null)} />
      )}
      {key('+', 1)}
    </View>
  );
};
export const AmountInput = ({ text, onText, currency, id, auto }: { text: string; onText: (t: string) => void; currency: string; id?: string; auto?: boolean }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
    <TextInput testID={id} value={text} onChangeText={onText} inputMode="decimal" autoFocus={auto} selectTextOnFocus maxLength={9} placeholder="0" placeholderTextColor={C.rose} style={[s.big, { width: 190 }]} accessibilityLabel={`Amount in ${currency}`} />
    <T size={24} w="heavy" color={C.soft}>{currency}</T>
  </View>
);
export const Chips = <V extends string>({ items, value, onPick }: { items: readonly V[]; value: V; onPick: (v: V) => void }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
    {items.map(x => <Press key={x} onPress={() => onPick(x)} selected={x === value} style={[s.chip, x === value && { backgroundColor: C.berry }]}><T size={16} w="bold" color={x === value ? '#fff' : C.ink}>{x}</T></Press>)}
  </View>
);

const PATHS = {
  home: 'M4 11.2 12 4l8 7.2V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19ZM9.5 20v-5.5h5V20',
  calendar: 'M5.5 5.5h13A1.5 1.5 0 0 1 20 7v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V7a1.5 1.5 0 0 1 1.5-1.5ZM4 10.2h16M8.5 3.5v4M15.5 3.5v4',
  savings: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17ZM12 16c-5-3.4-4.2-7-2-7 1.1 0 1.7.7 2 1.4.3-.7.9-1.4 2-1.4 2.2 0 3 3.6-2 7Z',
  settings: 'M4 7.500h9M17.500 7.500H20M4 16.500h2.500M11 16.500h9M15.250 5.250a2.250 2.250 0 1 1 0 4.500 2.250 2.250 0 0 1 0-4.500ZM8.750 14.250a2.250 2.250 0 1 1 0 4.500 2.250 2.250 0 0 1 0-4.500Z',
  left: 'M14.500 5.500 8 12l6.500 6.500', right: 'M9.500 5.500 16 12l-6.500 6.500', check: 'M5 12.500 10 17.500 19.500 7',
};
export type IconName = keyof typeof PATHS;
export const Icon = ({ name, color = C.ink, size = 26, width = 2 }: { name: IconName; color?: string; size?: number; width?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d={PATHS[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);

/** Browsers draw a black frame around a field that is being typed in. */
export const noOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {};
export const s = StyleSheet.create({
  button: { height: 62, borderRadius: 31, backgroundColor: C.berry, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  card: { backgroundColor: C.card, borderRadius: 26, padding: 20, gap: 12 },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, gap: 18, width: '100%', maxWidth: 480, alignSelf: 'center' },
  round: { width: 58, height: 58, borderRadius: 29, backgroundColor: C.blush, alignItems: 'center', justifyContent: 'center' },
  big: { fontFamily: F.heavy, fontSize: 46, color: C.ink, textAlign: 'center', padding: 6, borderRadius: 20, backgroundColor: C.card, ...noOutline },
  chip: { minWidth: 52, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
});
