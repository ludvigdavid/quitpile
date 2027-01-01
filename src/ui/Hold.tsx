import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { feel } from '../native/feel';
import { Press, T } from './parts';
import { C } from './theme';

export const HOLD = 2000, MAIN = 62; // ms, and the height of the one button on Home
const native = Platform.OS !== 'web', TAP = 300;
type On = { sound: boolean; haptics: boolean };

/** The daily check-in: fills while it is held and is done when it is full. Letting go early empties it again, and a short tap opens the other answers. */
export const Hold = ({ text, onDone, onTap, on, width }: { text: string; onDone: () => void; onTap: () => void; on: On; width: number }) => {
  const v = useRef(new Animated.Value(0)).current, since = useRef(0), tick = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [holding, setHolding] = useState(false);
  useEffect(() => () => { clearTimeout(tick.current); since.current = 0; v.stopAnimation(); }, [v]);

  const start = () => {
    if (since.current) return;
    const t0 = since.current = Date.now(); setHolding(true);
    const next = () => { const part = Math.min(1, (Date.now() - t0) / HOLD); feel.charge(part, on); tick.current = setTimeout(next, 240 - 165 * part); }; // faster and higher towards the end
    tick.current = setTimeout(next, TAP / 2);
    Animated.timing(v, { toValue: 1, duration: HOLD, easing: Easing.linear, useNativeDriver: native }).start(({ finished }) => { if (finished && since.current) { since.current = 0; clearTimeout(tick.current); onDone(); } });
  };
  const stop = (tap: boolean) => {
    if (!since.current) return;
    const short = Date.now() - since.current < TAP;
    since.current = 0; clearTimeout(tick.current); setHolding(false);
    Animated.timing(v, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: native }).start();
    if (tap && short) onTap();
  };
  // A browser opens its menu on a long press, and a keyboard has no finger to hold with.
  const browser = native ? {} : { onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(), onKeyDown: (e: { key: string; repeat?: boolean; preventDefault(): void }) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); onTap(); } }, tabIndex: 0 };
  return (
    <Animated.View
      testID="check" accessible accessibilityRole="button" accessibilityLabel={text} accessibilityHint="Hold for two seconds to answer yes, or tap to choose" onAccessibilityTap={onTap} {...(browser as object)}
      onStartShouldSetResponder={() => true} onResponderGrant={start} onResponderRelease={() => stop(true)} onResponderTerminate={() => stop(false)} onResponderTerminationRequest={() => false}
      style={[{ height: MAIN, borderRadius: MAIN / 2, backgroundColor: C.berry, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', transform: [{ scale: v.interpolate({ inputRange: [0, 0.06, 0.9, 1], outputRange: [1, 0.97, 0.95, 1.02] }) }] }, native ? null : ({ touchAction: 'none', cursor: 'pointer' } as object)]}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width, height: MAIN, backgroundColor: '#7E1738', transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }] }} />
      <T size={18} w="heavy" color="#fff" center>{text}</T>
      <T size={14} w="bold" color="#FBDDE0" center>{holding ? 'Keep holding' : 'Press and hold'}</T>
    </Animated.View>
  );
};

/** The same button once there is nothing to hold for. */
export const Calm = ({ text, note, onPress, id }: { text: string; note: string; onPress?: () => void; id?: string }) => {
  const since = useRef(Date.now()); // the finger that has just held the button must not press this one
  return (
    <Press id={id} label={`${text}. ${note}`} disabled={!onPress} onPress={() => { if (Date.now() - since.current > 700) onPress?.(); }} style={{ height: MAIN, borderRadius: MAIN / 2, backgroundColor: C.blush, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ alignItems: 'center' }}><T size={18} w="heavy" color={C.berry} center>{text}</T><T size={14} w="bold" color={C.soft} center>{note}</T></View>
    </Press>
  );
};
