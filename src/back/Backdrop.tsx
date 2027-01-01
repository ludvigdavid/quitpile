// Backgrounds to choose between, all in the app's off-white, blush and rose. Plain is the standard until one is chosen.
import { memo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { Drifter } from './Drifter';

export const BACKS = ['Plain', 'Waves', 'Mist', 'Curves', 'Silk'] as const;
export type Back = (typeof BACKS)[number];
export const backOf = (name?: string): Back => BACKS.find(b => b === name) ?? 'Plain';
const fill = (id: string, from: string, to: string) => <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={from} /><Stop offset="1" stopColor={to} /></LinearGradient></Defs>;

/** One wave from side to side, filled down to the bottom. */
const wave = (w: number, h: number, top: number, high: number, turns: number, shift: number) => {
  let d = `M0 ${h}`;
  for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2 * turns + shift; d += `L${((i / 60) * w).toFixed(1)} ${(top + Math.sin(a) * high + Math.sin(a * 0.5 + shift) * high * 0.5).toFixed(1)}`; }
  return d + `L${w} ${h}Z`;
};
const WAVES = [[0.34, 0.040, 1.3, 0.4, '#FAEAE5', '#FAE8E3', -0.34, 34], [0.47, 0.045, 1.1, 2.3, '#F8E1DC', '#F7DFDA', 0.30, 27], [0.62, 0.036, 1.5, 4.2, '#F5D6D1', '#F4D3CF', -0.32, 39], [0.76, 0.030, 1.2, 1.2, '#F1C9C5', '#F2CCC8', 0.28, 31]] as const;
const Waves = ({ w, h }: { w: number; h: number }) => WAVES.map(([top, high, turns, shift, from, to, x, time], i) => {
  const wide = w * 1.7, left = x < 0 ? 0 : -w * 0.34, y = h * (top - high * 1.6), tall = h * 1.02 - y; // no larger than it has to be, it is kept as a picture
  return <Drifter key={i} x={w * x} y={h * 0.008} time={time} style={{ position: 'absolute', left, top: y, width: wide, height: tall }}><Svg width={wide} height={tall}>{fill('w' + i, from, to)}<Path d={wave(wide, tall, h * high * 1.6, h * high, turns * 1.3, shift)} fill={`url(#w${i})`} /></Svg></Drifter>;
});

const SPOTS = [[0.02, 0.44, 0.82, '#EFB9B6', 0.85, 0.34, 0.07, 29], [0.98, 0.30, 0.66, '#FBE3DC', 1, -0.30, 0.10, 37], [0.92, 0.80, 0.86, '#EDB3B6', 0.80, -0.32, -0.10, 33], [0.10, 0.94, 0.70, '#F6D9D3', 1, 0.30, -0.08, 41]] as const;
const SMALL = 4; // drawn small and enlarged, which a soft spot doesn't show but the memory does
const Mist = ({ w, h }: { w: number; h: number }) => SPOTS.map(([cx, cy, r, colour, strong, x, y, time], i) => {
  const R = (Math.max(w, h * 0.5) * r) / SMALL;
  return <Drifter key={i} x={w * x} y={h * y} from={SMALL} scale={SMALL * 1.12} time={time} style={{ position: 'absolute', left: w * cx - R, top: h * cy - R, width: R * 2, height: R * 2 }}><Svg width={R * 2} height={R * 2}>
    <Defs><RadialGradient id={'m' + i} cx="50%" cy="50%" r="50%">{[0, 0.2, 0.4, 0.6, 0.8, 1].map(s => <Stop key={s} offset={s} stopColor={colour} stopOpacity={strong * Math.cos((s * Math.PI) / 2) ** 2} />)}</RadialGradient></Defs><Circle cx={R} cy={R} r={R} fill={`url(#m${i})`} /></Svg></Drifter>;
});

const Curves = ({ w, h }: { w: number; h: number }) => (
  <Svg width={w} height={h} viewBox="0 0 100 200" preserveAspectRatio="none">
    <Path d="M100 34C70 40 74 74 44 82S6 96 0 122V200H100Z" fill="#FAEAE5" />
    <Path d="M0 74C22 70 30 96 56 100S92 122 100 112V200H0Z" fill="#F3CFCB" opacity={0.55} />
    <Path d="M100 84C84 92 88 124 58 132S12 138 0 164V200H100Z" fill="#F0BFBD" opacity={0.5} />
    <Path d="M0 128C20 124 32 150 60 152S90 172 100 164V200H0Z" fill="#FBEDE8" opacity={0.75} />
    <Path d="M100 150C80 154 76 178 46 180S10 188 0 194V200H100Z" fill="#EDB6B6" opacity={0.5} />
  </Svg>
);

export const Backdrop = memo(function Backdrop({ back, width: w, height: h }: { back: Back; width: number; height: number }) {
  if (back === 'Plain') return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {back === 'Waves' ? <Waves w={w} h={h} /> : back === 'Mist' ? <Mist w={w} h={h} /> : back === 'Curves' ? <Curves w={w} h={h} /> : <Image source={require('../../assets/silk.jpg')} resizeMode="cover" style={{ width: w, height: h }} />}
    </View>
  );
});
