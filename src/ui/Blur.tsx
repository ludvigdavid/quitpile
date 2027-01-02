import { BlurView } from 'expo-blur';
import { Animated, StyleSheet } from 'react-native';
import { useTaste } from './taste';
/** Blurs everything behind it. */
export const Blur = ({ part }: { /** 0 to 1. */ part: Animated.Value }) => <Animated.View style={[StyleSheet.absoluteFill, { opacity: part }]}><BlurView intensity={45} tint={useTaste().dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} /></Animated.View>;
