import { Animated, StyleSheet } from 'react-native';
import { useTaste } from './taste';
/** Blurs everything behind it. It fades by itself: with a see-through view around it browsers leave the blur out, also afterwards. */
export const Blur = ({ part }: { /** 0 to 1. */ part: Animated.Value }) => <Animated.View style={[StyleSheet.absoluteFill, { opacity: part, backgroundColor: useTaste().dark ? 'rgba(10,13,18,.5)' : 'rgba(255,255,255,.3)', backdropFilter: 'blur(14px) saturate(1.3)' } as object]} />;
