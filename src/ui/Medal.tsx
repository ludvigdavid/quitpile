import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import type { Badge, Kind } from '../engine/badges';
import { Icon, type IconName } from './icons';
import { T } from './parts';
import { useTaste } from './taste';
import { C, mix } from './theme';

/** A round edge with waves: lobes is how many, deep how far they go in. */
const edge = (lobes: number, deep: number, r = 43) => 'M' + Array.from({ length: 144 }, (_, i) => { const a = (i / 72) * Math.PI, k = r * (1 - deep + deep * Math.cos(lobes * a)); return `${(50 + k * Math.sin(a)).toFixed(1)} ${(46 - k * Math.cos(a)).toFixed(1)}`; }).join('L') + 'Z';
/** Each kind has an edge of its own, which gets finer with the rank. */
export const EDGES: Record<Kind, [string, string, string]> = { time: [edge(8, 0.045), edge(12, 0.045), edge(18, 0.05)], money: [edge(0, 0), edge(30, 0.018), edge(40, 0.03)], cigarettes: [edge(6, 0.05), edge(6, 0.07), edge(6, 0.09)], vapes: [edge(7, 0.05), edge(7, 0.07), edge(14, 0.06)], row: [edge(5, 0.06), edge(10, 0.06), edge(15, 0.06)], body: [edge(4, 0.06), edge(4, 0.085), edge(4, 0.11)] };
export const TAILS = 'M30 74L22 99L35 94L43 104L50 80ZM70 74L78 99L65 94L57 104L50 80Z';
/** A badge: coloured when it is unlocked, grey until then. */
export const Medal = memo(function Medal({ kind, rank, big, small, icon, on, size }: Pick<Badge, 'kind' | 'rank' | 'big' | 'small' | 'icon'> & { on: boolean; size: number }) {
  const { fill: accent, font } = useTaste(), light = mix('#FFFFFF', accent, 0.62), dark = mix('#101828', accent, 0.72), id = 'm' + accent.slice(1), ink = on ? '#fff' : C.off.ink, d = EDGES[kind][rank - 1], both = !!big && !!(small || icon);
  const px = big ? Math.min((size * (both ? 0.245 : 0.3)) / font.tall, (size * 0.56) / (Math.max(1.6, big.replace('.', '').length) * font.wide)) : 0, top = (size * 46) / 100;
  return (
    <View style={{ width: size, height: size * 1.06 }}>
      <Svg width={size} height={size * 1.06} viewBox="0 0 100 106" style={{ position: 'absolute' }}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={light} /><Stop offset="1" stopColor={accent} /></LinearGradient><LinearGradient id={id + 'i'} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={accent} /><Stop offset="1" stopColor={mix('#FFFFFF', accent, 0.8)} /></LinearGradient></Defs>
        <Path d={TAILS} fill={on ? dark : C.off.tails} /><Path d={d} fill={on ? `url(#${id})` : C.off.edge} />
        <Circle cx={50} cy={46} r={33.5} fill={on ? `url(#${id}i)` : C.off.face} stroke={on ? '#fff' : C.off.rim} strokeOpacity={on ? 0.5 : 0.9} strokeWidth={1.3} />
        {rank > 1 ? <Circle cx={50} cy={46} r={30.3} fill="none" stroke={on ? '#fff' : C.off.tails} strokeOpacity={on ? 0.45 : 1} strokeWidth={rank > 2 ? 1.6 : 1} strokeDasharray={rank > 2 ? [0.1, 4.66] : undefined} strokeLinecap="round" /> : null}
      </Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: top * 2, alignItems: 'center', justifyContent: 'center', gap: size * 0.035 }}>
        {icon ? <Icon name={icon as IconName} size={size * (big ? 0.2 : 0.4)} width={big ? 2.2 : 1.8} color={ink} /> : null}
        {big ? <View style={{ height: px * font.tall }}><View style={{ marginTop: px * (font.tall - font.base) }}><T size={px} w="heavy" fixed color={ink}>{big}</T></View></View> : null}
        {small ? <View style={{ height: size * 0.11, justifyContent: 'center' }}><T exact size={size * 0.115} w="heavy" color={ink}>{small}</T></View> : null}
      </View>
    </View>
  );
});
