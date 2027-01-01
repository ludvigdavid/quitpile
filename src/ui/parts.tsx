import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useInset } from './inset';
import Svg, { Path } from 'react-native-svg';
import { useTaste } from './taste';
import { C } from './theme';

/** Slanted letters reach a little outside their line, and browsers cut that off. */
const UNCUT = (Platform.OS === 'web' ? { overflow: 'visible', textOverflow: 'clip' } : {}) as TextStyle;
const native = Platform.OS !== 'web';
export const T = ({ children, size = 16, w = 'bold', color = C.ink, center, fixed, exact, style, onPress }: { /** On a page that must fit the screen: doesn't grow with the phone's text size. */ exact?: boolean; onPress?: () => void; children: ReactNode; size?: number; w?: 'bold' | 'heavy'; color?: string; center?: boolean; /** Already as large as fits. */ fixed?: boolean; style?: StyleProp<TextStyle> }) => {
  const { font } = useTaste(), big = fixed && w === 'heavy', px = fixed ? size : size * font.scale;
  return <Text onPress={onPress} maxFontSizeMultiplier={fixed || exact ? 1 : 1.25} numberOfLines={fixed ? 1 : undefined} style={[{ fontFamily: big ? font.huge : font[w], fontSize: px, lineHeight: size * (fixed ? 1.2 : 1.3), color, textAlign: center ? 'center' : 'auto' }, big ? UNCUT : null, style]}>{children}</Text>;
};

/** A number where only the digits that changed glide into their new value. */
export const Digits = ({ text, size, color = C.ink, ms = 520 }: { text: string; size: number; color?: string; /** 0: changes at once. */ ms?: number }) => {
  const chars = [...text];
  return (
    <View style={{ flexDirection: 'row' }} accessible accessibilityLabel={text}>
      {chars.map((c, i) => <Digit key={chars.length - i} c={c} size={size} color={color} ms={ms} />)}
    </View>
  );
};
const Digit = ({ c, size, color, ms }: { c: string; size: number; color: string; ms: number }) => {
  const { font } = useTaste(), [pair, setPair] = useState({ now: c, before: '' });
  const v = useRef(new Animated.Value(1)).current;
  if (pair.now !== c) setPair({ now: c, before: ms ? pair.now : '' });
  useEffect(() => {
    if (!pair.before) { v.stopAnimation(); v.setValue(1); return; }
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, [pair, v]); // ms belongs to the change, it doesn't start one
  const st = { fontFamily: font.huge, fontSize: size, lineHeight: size * 1.2, color, fontVariant: ['tabular-nums' as const] };
  return (
    <View style={{ height: size * 1.2 }}>
      <Animated.Text maxFontSizeMultiplier={1} style={[st, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [size * 0.3, 0] }) }] }]}>{pair.now}</Animated.Text>
      {pair.before ? <Animated.Text maxFontSizeMultiplier={1} style={[st, { position: 'absolute', left: 0, opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.3] }) }] }]}>{pair.before}</Animated.Text> : null}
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
export const Button = ({ text, onPress, disabled, id, color = C.berry, on = '#fff' }: { color?: string; on?: string; text: string; onPress: () => void; disabled?: boolean; id?: string }) => (
  <Press onPress={onPress} disabled={disabled} id={id} style={[s.button, { backgroundColor: color }, disabled && { backgroundColor: C.line }]}>
    <T size={18} w="heavy" color={disabled ? C.soft : on} center>{text}</T>
  </Press>
);
export const Link = ({ text, onPress, id }: { text: string; onPress: () => void; id?: string }) => (
  <Pressable onPress={onPress} testID={id} accessibilityRole="button" hitSlop={8} style={{ paddingVertical: 10, paddingHorizontal: 14, alignSelf: 'center' }}><T size={17} w="heavy" color={C.berry}>{text}</T></Pressable>
);
export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[s.card, style]}>{children}</View>;
export const Sheet = ({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) => {
  const i = useInset();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(61,36,49,.35)' }]} onPress={onClose} accessibilityLabel="Close" />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView keyboardShouldPersistTaps="handled" bounces={false} style={[s.sheet, { maxHeight: useWindowDimensions().height * 0.94 }]} contentContainerStyle={{ padding: 22, paddingBottom: i.bottom + 20, gap: 16 }}><T size={26} w="heavy">{title}</T>{children}</ScrollView></KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const PATHS = {
  gear: `M${Array.from({ length: 32 }, (_, i) => { const a = ((i - 1.5) * Math.PI) / 16, r = i % 4 === 1 || i % 4 === 2 ? 10.3 : 7.7; return `${(12 + r * Math.sin(a)).toFixed(2)} ${(12 - r * Math.cos(a)).toFixed(2)}`; }).join('L')}ZM15.200 12a3.200 3.200 0 1 1-6.400 0a3.200 3.200 0 1 1 6.400 0Z`,
  down: 'M5.500 9.500 12 16l6.500-6.500', check: 'M5 12.500 10 17.500 19.500 7',
  left: 'M14.500 5.500 8 12l6.500 6.500', right: 'M9.500 5.500 16 12l-6.500 6.500',
};
export type IconName = keyof typeof PATHS;
export const Icon = ({ name, color = C.ink, size = 26, width = 2 }: { name: IconName; color?: string; size?: number; width?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d={PATHS[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);

export const s = StyleSheet.create({
  button: { height: 62, borderRadius: 31, backgroundColor: C.berry, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  card: { backgroundColor: C.card, borderRadius: 26, padding: 20, gap: 12 },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30, flexGrow: 0, width: '100%', maxWidth: 480, alignSelf: 'center' },
});
