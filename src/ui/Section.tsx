import type { ReactNode } from 'react';
import { Platform, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Drifter } from './Drifter';
import { useInset } from './inset';

const HIGH = 10;
/** How much of the next page shows at the bottom of a page, the wave not counted. */
export const PEEK = 16;
/** One swipe moves exactly one page. The iPhone app does the same with pagingEnabled. */
export const SNAP = (Platform.OS === 'web' ? { scrollSnapAlign: 'start', scrollSnapStop: 'always' } : {}) as ViewStyle;
/** Room above and below the content of a page. */
export const useRoom = (last?: boolean) => { const i = useInset(); return { top: i.top + 18, bottom: last ? i.bottom + 14 : PEEK + HIGH * 2 + 10 + Math.round(i.bottom * 0.6) }; };
/** The upper edge of a page. */
export const Wave = ({ color, width, turn }: { color: string; width: number; turn: 1 | -1 }) => {
  const up = PEEK + Math.round(useInset().bottom * 0.6);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: -HIGH * 2 - up, width, height: HIGH * 2 + up + 1, overflow: 'hidden' }}>
      <Drifter x={turn * width * 0.5} y={0} time={18} style={{ marginLeft: turn > 0 ? -width * 0.75 : -width * 0.25, width: width * 2 }}><Svg width={width * 2} height={HIGH * 2 + up + 1}><Path d={`M0 ${HIGH}${Array.from({ length: 4 }, (_, i) => `q${width / 4} ${(i % 2 ? 1 : -1) * HIGH * 2} ${width / 2} 0`).join('')}V${HIGH * 2 + up + 1}H0Z`} fill={color} /></Svg></Drifter>
    </View>
  );
};
/** A page in its own colour, as high as the screen. Its upper edge is a slow wave that reaches into the page before. */
export const Section = ({ color, width, height, turn, last, children }: { color: string; width: number; height: number; turn: 1 | -1; last?: boolean; children: ReactNode }) => {
  const room = useRoom(last);
  return (
    <View style={[{ width, height, backgroundColor: color, paddingTop: room.top, paddingBottom: room.bottom, justifyContent: 'center' }, SNAP]}>
      <Wave color={color} width={width} turn={turn} />
      {children}
    </View>
  );
};
