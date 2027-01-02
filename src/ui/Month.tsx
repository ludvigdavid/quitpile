import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { key, parse } from '../engine/time';
import { Icon } from './icons';
import { T } from './parts';
import { useTaste } from './taste';
import { C } from './theme';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const longDate = (k: string) => { const d = parse(k); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const shortDate = (k: string) => { const d = parse(k); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}${d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear()}`; };

/** One month, weeks starting on Monday. cell() decides how each day looks. */
export const Month = ({ at, min, max, cell, onDay, foot }: { at: string; min?: string; max?: string; cell: (day: string) => { bg?: string; ring?: string; color: string; label?: string }; onDay: (day: string) => void; foot?: (month: string) => ReactNode }) => {
  const { accent } = useTaste(), [month, setMonth] = useState(at.slice(0, 7));
  const [y, m] = month.split('-').map(Number), lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, n = new Date(y, m, 0).getDate();
  const go = (d: number) => setMonth(key(new Date(y, m - 1 + d, 1, 12)).slice(0, 7));
  const cells = [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
  const arrow = (dir: 'left' | 'right', ok: boolean) => (
    <Pressable disabled={!ok} onPress={() => go(dir === 'left' ? -1 : 1)} accessibilityRole="button" accessibilityLabel={dir === 'left' ? 'Previous month' : 'Next month'} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: ok ? 1 : 0.2 }}><Icon name={dir} color={accent} width={2.4} /></Pressable>
  );
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {arrow('left', !min || month > min.slice(0, 7))}<T size={18} w="heavy">{MONTHS[m - 1]} {y}</T>{arrow('right', !max || month < max.slice(0, 7))}
      </View>
      <View style={{ flexDirection: 'row', marginTop: 6 }}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <View key={i} style={{ width: `${100 / 7}%` }}><T size={13} w="bold" color={C.soft} center>{d}</T></View>)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', minHeight: 288 }}>
        {cells.map((d: string | null, i) => {
          if (!d) return <View key={i} style={{ width: `${100 / 7}%`, height: 48 }} />;
          const c = cell(d), off = (min && d < min) || (max && d > max);
          return (
            <Pressable key={d} testID={d} disabled={!!off} onPress={() => onDay(d)} accessibilityRole="button" accessibilityLabel={`${longDate(d)}${c.label ? ', ' + c.label : ''}`} style={{ width: `${100 / 7}%`, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg, borderWidth: c.ring ? 2 : 0, borderColor: c.ring, opacity: off ? 0.35 : 1 }}>
                <T size={16} w="bold" color={c.color}>{Number(d.slice(8))}</T>
              </View>
            </Pressable>
          );
        })}
      </View>
      {foot?.(month)}
    </View>
  );
};
