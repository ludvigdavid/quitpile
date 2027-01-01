import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import { feel } from '../native/feel';
import { Link, T } from './parts';
import { C } from './theme';

export const HOLD = 2000; // ms
const native = Platform.OS !== 'web';
type On = { sound: boolean; haptics: boolean };

/** The daily check-in: fills while it is held, and checks in when it is full. Letting go early empties it again. */
export const Hold = ({ text, onDone, on, width, children }: { text: string; onDone: () => void; on: On; width: number; /** A link under the button. */ children?: ReactNode }) => {
  const v = useRef(new Animated.Value(0)).current, held = useRef(false), tick = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [holding, setHolding] = useState(false), [early, setEarly] = useState(0), [reader, setReader] = useState(false);
  useEffect(() => { if (native) AccessibilityInfo.isScreenReaderEnabled().then(setReader).catch(() => {}); return () => { clearTimeout(tick.current); v.stopAnimation(); }; }, [v]);

  const start = () => {
    if (held.current) return;
    held.current = true; setHolding(true);
    const t0 = Date.now();
    const next = () => { const part = Math.min(1, (Date.now() - t0) / HOLD); feel.charge(part, on); tick.current = setTimeout(next, 240 - 165 * part); }; // faster and higher towards the end
    next();
    Animated.timing(v, { toValue: 1, duration: HOLD, easing: Easing.linear, useNativeDriver: native }).start(({ finished }) => { if (finished && held.current) { held.current = false; clearTimeout(tick.current); onDone(); } });
  };
  const stop = () => {
    if (!held.current) return;
    held.current = false; clearTimeout(tick.current); setHolding(false); setEarly(n => n + 1);
    Animated.timing(v, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: native }).start();
  };
  // A browser opens its menu on a long press, and a keyboard has no finger to hold with.
  const browser = native ? {} : { onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(), onKeyDown: (e: { key: string; repeat?: boolean; preventDefault(): void }) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); onDone(); } }, tabIndex: 0 };
  return (
    <View>
      <Animated.View
        testID="check" accessible accessibilityRole="button" accessibilityLabel={text} accessibilityHint={reader ? undefined : 'Press and hold for two seconds'} onAccessibilityTap={onDone} {...(browser as object)}
        onStartShouldSetResponder={() => true} onResponderGrant={start} onResponderRelease={stop} onResponderTerminate={stop} onResponderTerminationRequest={() => false}
        style={[{ height: 60, borderRadius: 30, backgroundColor: C.berry, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', transform: [{ scale: v.interpolate({ inputRange: [0, 0.06, 0.9, 1], outputRange: [1, 0.97, 0.95, 1.02] }) }] }, native ? null : ({ touchAction: 'none', cursor: 'pointer' } as object)]}>
        <Animated.View style={{ position: 'absolute', left: 0, top: 0, width, height: 60, backgroundColor: '#7E1738', transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }] }} />
        <T size={18} w="heavy" color="#fff" center>{text}</T>
        <T size={14} w="bold" color="#FBDDE0" center>{holding ? 'Keep holding' : 'Press and hold'}</T>
      </Animated.View>
      <View style={{ flexDirection: 'row', justifyContent: 'center' }}>{early > 1 ? <Link id="tap-instead" text="Check in with a tap" onPress={onDone} /> : null}{children}</View>
    </View>
  );
};
