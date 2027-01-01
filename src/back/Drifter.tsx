import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

export type Drift = { /** How far it goes, in points, before it turns back. */ x?: number; y?: number; from?: number; scale?: number; /** Seconds one way. */ time: number };
/** Moves what it holds very slowly back and forth. Runs outside JavaScript, and stands still with Reduce Motion. */
export const Drifter = ({ x = 0, y = 0, from = 1, scale = from, time, style, children }: Drift & { style: ViewStyle; children: ReactNode }) => {
  const still = useReducedMotion();
  return <Animated.View style={[style, still ? { transform: [{ scale: from }] } : { animationName: { from: { transform: [{ translateX: 0 }, { translateY: 0 }, { scale: from }] }, to: { transform: [{ translateX: x }, { translateY: y }, { scale }] } }, animationDuration: `${time}s`, animationIterationCount: 'infinite', animationDirection: 'alternate', animationTimingFunction: 'ease-in-out' }]}>{children}</Animated.View>;
};
