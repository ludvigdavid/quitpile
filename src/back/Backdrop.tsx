// The background of every screen: four broad waves in blush and rose that drift very slowly.
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Drifter } from './Drifter';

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

export const Backdrop = memo(function Backdrop({ width, height }: { width: number; height: number }) {
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}><Waves w={width} h={height} /></View>;
});
