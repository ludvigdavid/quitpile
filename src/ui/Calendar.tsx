import { memo, useRef, useState } from 'react';
import { Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { addDays, key } from '../engine/time';
import { tick } from './feel';
import { longDate, MONTHS } from './Month';
import { mix, type Look } from './looks';
import { T } from './parts';
import { useTaste } from './taste';

type Props = { look: Look; days: Record<string, true>; first: string; today: string; width: number; /** Room for it. */ height: number; onDay: (d: string) => void };
const One = memo(function One({ month, look, days, first, today, width, height, onDay }: Props & { month: string }) {
  const [y, m] = month.split('-').map(Number), lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, n = new Date(y, m, 0).getDate(), ink = look.on[0], back = look.bands[0], tint = mix(back, ink, 0.26);
  const cell = Math.floor((width - 40) / 7), title = Math.min(height * 0.095, (width - 64) / (9 * useTaste().font.letter)), row = Math.min(cell * 1.5, (height - 84 - title * 1.2) / 6), dot = Math.min(50, cell - 4, row - 5), all = Array.from({ length: n }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`), marked = all.filter(d => days[d]).length;
  const flows = (d: string, col: number, side: -1 | 1) => { const e = addDays(d, side); return !!days[d] && !!days[e] && col !== (side < 0 ? 0 : 6) && e.slice(0, 7) === month; };
  return (
    <View style={{ width, paddingHorizontal: 20 }}>
      <View style={{ paddingHorizontal: 6 }}><T size={title} w="heavy" color={ink} fixed>{MONTHS[m - 1]}</T><T exact size={17} color={ink} style={{ opacity: 0.85 }}>{y}{marked ? `, ${marked} smoke-free ${marked === 1 ? 'day' : 'days'}` : ''}</T></View>
      <View style={{ flexDirection: 'row', marginTop: 12, marginBottom: 4 }}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <View key={i} style={{ width: cell }}><T exact size={14} color={ink} center style={{ opacity: 0.75 }}>{d}</T></View>)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: cell * 7, minHeight: row * 6 }}>
        {Array.from({ length: lead }, (_, i) => <View key={i} style={{ width: cell, height: row }} />)}
        {all.map((d, i) => {
          const col = (lead + i) % 7, on = !!days[d], open = d >= first && d <= today, now = d === today;
          return (
            <Pressable key={d} testID={'day-' + d} disabled={!open} onPress={() => { tick(); onDay(d); }} accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: !open }} accessibilityLabel={`${now ? 'Today' : longDate(d)}${on ? ', smoke-free' : ''}`} style={{ width: cell, height: row, alignItems: 'center', justifyContent: 'center' }}>
              {([-1, 1] as const).map(side => flows(d, col, side) ? <View key={side} style={{ position: 'absolute', top: (row - dot) / 2, height: dot, left: side < 0 ? 0 : cell / 2, width: cell / 2 + 0.5, backgroundColor: tint }} /> : null)}
              <View style={{ width: dot, height: dot, borderRadius: dot / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? (now ? ink : tint) : undefined, borderWidth: on ? 0 : now ? 2.5 : open ? 1.5 : 0, borderColor: now ? ink : tint }}>
                <T size={17} w={on || now ? 'heavy' : 'bold'} color={on && now ? back : ink} style={open ? undefined : { opacity: 0.45 }} fixed>{i + 1}</T>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});
/** The marked days. Days in a row flow together. Earlier months by swiping, and any day since she quit can be marked or cleared with a tap. */
export const Calendar = memo(function Calendar(p: Props) {
  const list = useRef<ScrollViewInstance>(null), months: string[] = [], { width, first, today, look } = p;
  for (let m = today.slice(0, 7); m >= first.slice(0, 7) && months.length < 240; m = addDays(m + '-01', -1).slice(0, 7)) months.unshift(m);
  const [at, setAt] = useState(months.at(-1)!), i = Math.max(0, months.indexOf(at));
  return (
    <View>
      <ScrollView ref={list} testID="months" horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={32} onContentSizeChange={() => list.current?.scrollTo({ x: i * width, animated: false })} onScroll={e => { const m = months[Math.round(e.nativeEvent.contentOffset.x / width)]; if (m && m !== at) setAt(m); }} style={{ width }}>
        {months.map((m, k) => Math.abs(k - i) < 2 ? <One key={m} month={m} {...p} /> : <View key={m} style={{ width }} />)}
      </ScrollView>
      {months.length > 1 ? <T exact size={14} color={look.on[0]} center style={{ opacity: 0.75, marginTop: 2 }}>Swipe for other months</T> : null}
    </View>
  );
});
