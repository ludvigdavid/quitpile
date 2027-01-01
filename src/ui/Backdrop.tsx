import { memo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { PATHS, SCATTER, TILE } from './icons';
import { useStill } from './motion';

/** Faint icons all over the page that wander slowly. */
export const Backdrop = memo(function Backdrop({ color }: { color: string }) {
  const { width, height } = useWindowDimensions(), still = useStill(), across = Math.ceil(width / TILE) + 1, down = Math.ceil(height / TILE) + 1;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[{ width: across * TILE, flexDirection: 'row', flexWrap: 'wrap', opacity: 0.13 }, still ? null : { animationName: { to: { transform: [{ translateX: -TILE }, { translateY: -TILE }] } }, animationDuration: '46s', animationIterationCount: 'infinite', animationTimingFunction: 'linear' }]}>
        {Array.from({ length: across * down }, (_, i) => <Svg key={i} width={TILE} height={TILE} fill="none">{SCATTER.map(([n, x, y, turn, size], k) => <Path key={k} transform={`translate(${x} ${y}) scale(${size / 24}) rotate(${turn} 12 12)`} d={PATHS[n]} stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />)}</Svg>)}
      </Animated.View>
    </View>
  );
});
