import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Drifter } from './Drifter';

const HIGH = 10;
/** A part of the page in its own colour. Its upper edge is a slow wave over the part before. */
export const Section = ({ color, width, turn, last, children, onTop }: { color: string; width: number; turn: 1 | -1; last?: number; children: ReactNode; onTop: (y: number) => void }) => (
  <View onLayout={e => onTop(e.nativeEvent.layout.y)} style={{ width, backgroundColor: color, paddingTop: 44, paddingBottom: last ?? 76 }}>
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: -HIGH * 2, width, height: HIGH * 2 + 1, overflow: 'hidden' }}>
      <Drifter x={turn * width * 0.5} y={0} time={18} style={{ marginLeft: turn > 0 ? -width * 0.75 : -width * 0.25, width: width * 2 }}><Svg width={width * 2} height={HIGH * 2 + 1}><Path d={`M0 ${HIGH}${Array.from({ length: 4 }, (_, i) => `q${width / 4} ${(i % 2 ? 1 : -1) * HIGH * 2} ${width / 2} 0`).join('')}V${HIGH * 2 + 1}H0Z`} fill={color} /></Svg></Drifter>
    </View>
    {children}
  </View>
);
