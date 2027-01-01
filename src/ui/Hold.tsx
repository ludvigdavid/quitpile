import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { feel } from '../native/feel';
import { Press, T } from './parts';
import { C } from './theme';

export const HOLD = 2000, MAIN = 62; // ms, and the height of the one button on Home
const native = Platform.OS !== 'web';
type On = { sound: boolean; haptics: boolean };

/** The daily check-in: fills while it is held and is done when it is full. Letting go early empties it again. */
export const Hold = ({ text, onDone, on, width }: { text: string; onDone: () => void; on: On; width: number }) => {
  const v = useRef(new Animated.Value(0)).current, held = useRef(false), tick = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [holding, setHolding] = useState(false);
  useEffect(() => () => { clearTimeout(tick.current); held.current = false; v.stopAnimation(); }, [v]);

  const start = () => {
    if (held.current) return;
    const t0 = Date.now(); held.current = true; setHolding(true);
    const next = () => { const part = Math.min(1, (Date.now() - t0) / HOLD); feel.charge(part, on); tick.current = setTimeout(next, 240 - 165 * part); }; // faster and higher towards the end
    tick.current = setTimeout(next, 120);
    Animated.timing(v, { toValue: 1, duration: HOLD, easing: Easing.linear, useNativeDriver: native }).start(({ finished }) => { if (finished && held.current) { held.current = false; clearTimeout(tick.current); onDone(); } });
  };
  const stop = () => {
    if (!held.current) return;
    held.current = false; clearTimeout(tick.current); setHolding(false);
    Animated.timing(v, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: native }).start();
  };
  // A browser opens its menu on a long press, and a keyboard has no finger to hold with.
  const browser = native ? {} : { onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(), onKeyDown: (e: { key: string; repeat?: boolean; preventDefault(): void }) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); onDone(); } }, tabIndex: 0 };
  return (
    <Animated.View
      testID="check" accessible accessibilityRole="button" accessibilityLabel={text} accessibilityHint="Hold for two seconds" onAccessibilityTap={onDone} {...(browser as object)}
      onStartShouldSetResponder={() => true} onResponderGrant={start} onResponderRelease={stop} onResponderTerminate={stop} onResponderTerminationRequest={() => false}
      style={[{ height: MAIN, borderRadius: MAIN / 2, backgroundColor: C.berry, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', transform: [{ scale: v.interpolate({ inputRange: [0, 0.06, 0.9, 1], outputRange: [1, 0.97, 0.95, 1.02] }) }] }, native ? null : ({ touchAction: 'none', cursor: 'pointer' } as object)]}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width, height: MAIN, backgroundColor: '#7E1738', transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }] }} />
      <T size={18} w="heavy" color="#fff" center>{text}</T>
      <T size={14} w="bold" color="#FBDDE0" center>{holding ? 'Keep holding' : 'Press and hold'}</T>
    </Animated.View>
  );
};

/** The same button once there is nothing to hold for. */
export const Calm = ({ text, note, onPress, id, light }: { text: string; note: string; onPress?: () => void; id?: string; /** On a coloured background. */ light?: boolean }) => {
  const since = useRef(Date.now()); // the finger that has just held the button must not press this one
  return (
    <Press id={id} label={`${text}. ${note}`} disabled={!onPress} onPress={() => { if (Date.now() - since.current > 700) onPress?.(); }} style={{ height: MAIN, borderRadius: MAIN / 2, backgroundColor: light ? C.card : C.blush, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ alignItems: 'center' }}><T size={18} w="heavy" color={C.berry} center>{text}</T><T size={14} w="bold" color={C.soft} center>{note}</T></View>
    </Press>
  );
};
