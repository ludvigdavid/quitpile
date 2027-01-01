import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

/** Whether the phone is set to Reduce Motion. */
export const useStill = useReducedMotion;
type Loop = { time: number; style?: ViewStyle; children: ReactNode };
export type Drift = Loop & { /** How far it goes, in points, before it turns back. */ x: number; y: number };
const loop = (time: number) => ({ animationDuration: `${time}s`, animationIterationCount: 'infinite', animationDirection: 'alternate', animationTimingFunction: 'ease-in-out' }) as const;
/** Moves what it holds very slowly back and forth. Runs outside JavaScript, and stands still with Reduce Motion. time: seconds one way. */
export const Drifter = ({ x, y, time, style, children }: Drift) => {
  const still = useStill();
  return <Animated.View style={[style, still ? null : { animationName: { from: { transform: [{ translateX: 0 }, { translateY: 0 }] }, to: { transform: [{ translateX: x }, { translateY: y }] } }, ...loop(time) }]}>{children}</Animated.View>;
};
/** Grows and shrinks a hair, slowly. */
export const Breath = ({ time, style, children }: Loop) => {
  const still = useStill();
  return <Animated.View style={[style, still ? null : { animationName: { from: { transform: [{ scale: 1 }] }, to: { transform: [{ scale: 1.018 }] } }, ...loop(time) }]}>{children}</Animated.View>;
};
