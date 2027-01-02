import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { blast, pieces, type Piece } from './confetti';
import { useStill } from './motion';
import { MOST, type Throw } from './party';
import { pop } from './sound';

type Shot = { id: number; x: number; y: number; all: Piece[] };
const layers = new Set<(s: Shot) => void>(); let last = 0;
/** Throws confetti from a place on the screen, in the layer that lies on top. */
export const party: Throw = ({ x, y }, { n = 64, width = 120, wait = 0, hard, silent, paper } = {}) => { const go = () => { if (!silent) pop(hard); [...layers].at(-1)?.({ id: ++last, x, y, all: paper ? blast(n, paper) : pieces(n, width) }); }; if (wait) setTimeout(go, wait); else go(); };
const One = ({ p }: { p: Piece }) => {
  const v = useRef(new Animated.Value(0)).current, at = p.at ?? p.path.map((_, i) => i / (p.path.length - 1)), go = (f: (k: Piece['path'][0]) => number) => v.interpolate({ inputRange: at, outputRange: p.path.map(f) });
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: p.time * 1000, easing: Easing.linear, useNativeDriver: true }).start(); }, [v]);
  return <Animated.View style={{ position: 'absolute', left: -p.w / 2, top: -p.h / 2, width: p.w, height: p.h, borderRadius: p.round ? p.w / 2 : 2, backgroundColor: p.color, opacity: go(k => k.fade), transform: [{ translateX: go(k => k.x) }, { translateY: go(k => k.y) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.path.at(-1)!.turn}deg`] }) }, { scaleY: go(k => k.flip) }] }} />;
};
/** Where confetti is drawn: one over the app, and one in each sheet because a sheet covers the app. */
export const ConfettiLayer = () => {
  const [shots, setShots] = useState<Shot[]>([]), still = useStill();
  useEffect(() => {
    if (still) return; const ids = new Set<ReturnType<typeof setTimeout>>();
    const add = (s: Shot) => { setShots(all => (all.reduce((n, x) => n + x.all.length, s.all.length) > MOST ? all : [...all, s])); const id = setTimeout(() => { ids.delete(id); setShots(all => all.filter(x => x.id !== s.id)); }, 3000); ids.add(id); };
    layers.add(add); return () => { layers.delete(add); ids.forEach(clearTimeout); };
  }, [still]);
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 20 }]}>{shots.map(s => <View key={s.id} style={{ position: 'absolute', left: s.x, top: s.y }}>{s.all.map((p, i) => <One key={i} p={p} />)}</View>)}</View>;
};
export const useScreen = useWindowDimensions;
