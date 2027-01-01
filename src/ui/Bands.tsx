import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Drifter, useStill } from './Drifter';
import type { Look } from './looks';

export const HIGH = 9; // how far a wave swings
/** Two full waves, each as wide as the screen. */
const path = (w: number, h: number) => `M0 ${HIGH}${Array.from({ length: 4 }, (_, i) => `q${w / 4} ${(i % 2 ? 1 : -1) * HIGH * 2} ${w / 2} 0`).join('')}V${h}H0Z`;
const Band = ({ i, top, width, height, colour }: { i: number; top: number; width: number; height: number; colour: string }) => {
  const still = useStill(), y = useRef(new Animated.Value(top)).current;
  useEffect(() => { Animated.timing(y, { toValue: top, duration: still ? 0 : 950, delay: still ? 0 : i * 60, easing: Easing.inOut(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, [top]);
  return (
    <Animated.View style={{ position: 'absolute', left: 0, top: -HIGH, transform: [{ translateY: y }] }}>
      <Drifter x={(i % 2 ? 1 : -1) * width * 0.5} y={0} time={15 + i * 4} style={{ marginLeft: i % 2 ? -width * 0.75 : -width * 0.25, width: width * 2 }}><Svg width={width * 2} height={height}><Path d={path(width, height)} fill={colour} /></Svg></Drifter>
    </Animated.View>
  );
};
// Where the small things float: part of the width and height, size, how far they go and turn, seconds one way.
const FLOATS = [[0.72, 0.1, 30, -46, 60, 70, 19], [0.42, 0.27, 18, 40, 48, -60, 23], [0.86, 0.34, 24, -34, -52, 90, 27], [0.55, 0.47, 34, 52, -40, -80, 25], [0.9, 0.6, 18, -44, 46, 60, 21], [0.34, 0.68, 26, 36, 50, 75, 29], [0.68, 0.76, 20, -40, -44, -70, 24]] as const;
const Floats = ({ look, width, height }: { look: Look; width: number; height: number }) => FLOATS.map(([x, y, size, dx, dy, turn, time], i) => {
  const s = look.float === 'sun' ? size * 4.4 : look.float === 'star' ? size * 0.36 : size, light = i % 2 ? look.page : look.bands[1];
  return (
    <Drifter key={look.name + i} x={dx} y={dy} turn={turn} time={time} style={{ position: 'absolute', left: width * x - s / 2, top: height * y - s / 2, width: s, height: s }}>
      <Svg width={s} height={s} viewBox="0 0 20 20">
        {look.float === 'petal' ? <Path d="M10 19C2 14 3 4 10 1C17 4 18 14 10 19Z" fill={i % 2 ? '#F6CFCB' : '#D9778B'} opacity={0.55} />
          : look.float === 'bubble' ? <Circle cx={10} cy={10} r={8.6} fill="#FFFFFF" fillOpacity={0.16} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={1.1} />
          : look.float === 'star' ? <Circle cx={10} cy={10} r={9} fill="#FBE3DC" opacity={0.75} /> : <Circle cx={10} cy={10} r={9.5} fill={light} opacity={0.2} />}
      </Svg>
    </Drifter>
  );
});
/** The first screen's background: waves that flow to where they are wanted, with a few things floating slowly over them. tops: where the waves begin; those left out hide behind the last one, which turns into the page. */
export const Bands = memo(function Bands({ look, tops, end, width, height }: { look: Look; tops: number[]; end: number; width: number; height: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: look.bands[0], overflow: 'hidden' }]}>
      {[1, 2, 3].map(i => <Band key={i} i={i} top={tops[i - 1] ?? height} width={width} height={height} colour={look.bands[i]} />)}
      <Floats look={look} width={width} height={height} />
      <Band i={4} top={end} width={width} height={height} colour={look.page} />
    </View>
  );
}, (a, b) => a.look === b.look && a.width === b.width && a.height === b.height && a.end === b.end && a.tops.join() === b.tops.join());
