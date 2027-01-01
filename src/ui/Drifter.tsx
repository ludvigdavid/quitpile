import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import { useTaste } from './taste';
import Animated, { useReducedMotion } from 'react-native-reanimated';

/** Whether the phone is set to Reduce Motion. */
export const useStill = useReducedMotion;
export type Drift = { /** How far it goes, in points, before it turns back. */ x: number; y: number; /** How far it turns, in degrees. */ turn?: number; /** Seconds one way at pace 1 (taste.ts). */ time: number; style?: ViewStyle; children: ReactNode };
/** Moves what it holds slowly back and forth. Runs outside JavaScript, and stands still with Reduce Motion. */
export const Drifter = ({ x, y, turn = 0, time, style, children }: Drift) => {
  const still = useStill(), { pace } = useTaste();
  return <Animated.View style={[style, still ? null : { animationName: { from: { transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }] }, to: { transform: [{ translateX: x }, { translateY: y }, { rotate: `${turn}deg` }] } }, animationDuration: `${time / pace}s`, animationIterationCount: 'infinite', animationDirection: 'alternate', animationTimingFunction: 'ease-in-out' }]}>{children}</Animated.View>;
};
/** Breathes: grows and shrinks a little. */
export const Breathe = ({ time, children }: { time: number; children: ReactNode }) => {
  const still = useStill();
  return <Animated.View style={still ? null : { animationName: { from: { transform: [{ scale: 0.95 }] }, to: { transform: [{ scale: 1.04 }] } }, animationDuration: `${time}s`, animationIterationCount: 'infinite', animationDirection: 'alternate', animationTimingFunction: 'ease-in-out' }}>{children}</Animated.View>;
};
