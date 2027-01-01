import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { pieces, type Piece } from './confetti';
import { useStill } from './motion';

const One = ({ p }: { p: Piece }) => {
  const v = useRef(new Animated.Value(0)).current, at = p.path.map((_, i) => i / (p.path.length - 1)), go = (f: (k: Piece['path'][0]) => number) => v.interpolate({ inputRange: at, outputRange: p.path.map(f) });
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: p.time * 1000, easing: Easing.linear, useNativeDriver: true }).start(); }, [v]);
  return <Animated.View style={{ position: 'absolute', left: -p.w / 2, top: -p.h / 2, width: p.w, height: p.h, borderRadius: p.round ? p.w / 2 : 2, backgroundColor: p.color, opacity: go(k => k.fade), transform: [{ translateX: go(k => k.x) }, { translateY: go(k => k.y) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.path.at(-1)!.turn}deg`] }) }, { scaleY: go(k => k.flip) }] }} />;
};
/** Throws confetti each time shot goes up. */
export const Confetti = ({ shot, x, y, width, colors }: { shot: number; x: number; y: number; width: number; colors: string[] }) => {
  const [all, setAll] = useState<Piece[]>([]), still = useStill();
  useEffect(() => { if (!shot || still) return; setAll(pieces(54, width, colors)); const id = setTimeout(() => setAll([]), 2500); return () => clearTimeout(id); }, [shot]);
  return <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, zIndex: 5 }}>{all.map((p, i) => <One key={`${shot}-${i}`} p={p} />)}</View>;
};
