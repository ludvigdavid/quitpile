import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Breath, useStill } from '../back/Drifter';
import { feel } from '../native/feel';
import { Press, T } from './parts';
import { C } from './theme';

export const HOLD = 1000, MAIN = 62; // ms, and the height of the one button on Home
const native = Platform.OS !== 'web';
const DARK = '#7E1738', EDGE = 14; // the fill, and how wide its wavy front is
type On = { sound: boolean; haptics: boolean };

const ROUND = { height: MAIN, borderRadius: MAIN / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' } as const;
/** The front of the fill: a standing wave, two turns taller than the button so it can flow along it. */
const WAVE = `M0 0${Array.from({ length: 41 }, (_, i) => `L${(EDGE / 2 + Math.sin((i / 40) * Math.PI * 6) * (EDGE / 2)).toFixed(1)} ${((i / 40) * MAIN * 3).toFixed(1)}`).join('')}L0 ${MAIN * 3}Z`;

/** The button takes over after the other one: its colour fades into the new one, and it lands with a small bounce. */
const useArrive = (fresh: boolean, before: string) => {
  const still = useStill(), fade = useRef(new Animated.Value(fresh ? 1 : 0)).current, size = useRef(new Animated.Value(fresh && !still ? 0.95 : 1)).current;
  useEffect(() => {
    if (!fresh) return;
    Animated.timing(fade, { toValue: 0, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: native }).start();
    Animated.spring(size, { toValue: 1, speed: 14, bounciness: 13, useNativeDriver: native }).start();
  }, []);
  return { size, cover: <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: before, opacity: fade }]} /> };
};

/** The daily check-in: fills while it is held and is done when it is full. Letting go early empties it again. */
export const Hold = ({ text, onDone, on, width, fresh }: { text: string; onDone: () => void; on: On; width: number; /** Right after an undo. */ fresh: boolean }) => {
  const v = useRef(new Animated.Value(0)).current, held = useRef(false), tick = useRef<ReturnType<typeof setTimeout>>(undefined);
  const still = useStill(), { size, cover } = useArrive(fresh, C.card);
  useEffect(() => () => { clearTimeout(tick.current); held.current = false; v.stopAnimation(); }, [v]);

  const start = () => {
    if (held.current) return;
    const t0 = Date.now(); held.current = true;
    const next = () => { const part = Math.min(1, (Date.now() - t0) / HOLD); feel.charge(part, on); tick.current = setTimeout(next, 135 - 80 * part); }; // faster and higher towards the end
    tick.current = setTimeout(next, 70);
    Animated.timing(v, { toValue: 1, duration: HOLD, easing: Easing.linear, useNativeDriver: native }).start(({ finished }) => { if (finished && held.current) { held.current = false; clearTimeout(tick.current); onDone(); } });
  };
  const stop = () => {
    if (!held.current) return;
    held.current = false; clearTimeout(tick.current);
    Animated.timing(v, { toValue: 0, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: native }).start();
  };
  // A browser opens its menu on a long press, and a keyboard has no finger to hold with.
  const browser = native ? {} : { onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(), onKeyDown: (e: { key: string; repeat?: boolean; preventDefault(): void }) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); onDone(); } }, tabIndex: 0 };
  return (
    <Breath time={2.4}>
      <Animated.View
        testID="check" accessible accessibilityRole="button" accessibilityLabel={text} accessibilityHint="Hold for one second" onAccessibilityTap={onDone} {...(browser as object)}
        onStartShouldSetResponder={() => true} onResponderGrant={start} onResponderRelease={stop} onResponderTerminate={stop} onResponderTerminationRequest={() => false}
        style={[ROUND, { width, backgroundColor: C.berry, transform: [{ scale: still ? 1 : Animated.multiply(size, v.interpolate({ inputRange: [0, 0.1, 1], outputRange: [1, 0.97, 0.95] })) }] }, native ? null : ({ touchAction: 'none', cursor: 'pointer' } as object)]}>
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -EDGE, top: 0, width: width + EDGE * 2, height: MAIN, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-width - EDGE, 0] }) }] }}>
          <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: width + EDGE + 1, height: MAIN, backgroundColor: DARK }} />
          <Animated.View style={{ position: 'absolute', left: width + EDGE, top: 0, transform: [{ translateY: still ? 0 : v.interpolate({ inputRange: [0, 1], outputRange: [-MAIN * 2, 0] }) }] }}><Svg width={EDGE} height={MAIN * 3}><Path d={WAVE} fill={DARK} /></Svg></Animated.View>
        </Animated.View>
        {cover}
        <T size={19} w="heavy" color="#fff" center>{text}</T>
      </Animated.View>
    </Breath>
  );
};

/** The same button once there is nothing to hold for. */
export const Calm = ({ text, label, onPress, id, fresh }: { text: string; label: string; onPress?: () => void; id?: string; /** Right after the check-in. */ fresh?: boolean }) => {
  const since = useRef(Date.now()), { size, cover } = useArrive(!!fresh, DARK); // since: the finger that has just held the button must not press this one
  return (
    <Animated.View style={{ transform: [{ scale: size }] }}>
      <Press id={id} label={label} disabled={!onPress} onPress={() => { if (Date.now() - since.current > 700) onPress?.(); }} style={[ROUND, { backgroundColor: C.card }]}>
        {cover}<T size={19} w="heavy" color={C.berry} center>{text}</T>
      </Press>
    </Animated.View>
  );
};
