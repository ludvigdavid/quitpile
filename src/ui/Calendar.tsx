import { memo, useRef, useState } from 'react';
import { Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { percent } from '../engine/health';
import { monthMarks, rows } from '../engine/stats';
import { addDays, firstDay, key, type Save } from '../engine/time';
import { Bar, Bubble, Cell, Fold, Line, Rise, Title } from './Cell';
import { party, useScreen } from './Confetti';
import { tick } from './feel';
import { Icon } from './icons';
import { longDate, MONTHS } from './Month';
import { T } from './parts';
import { spot } from './party';
import { useTaste } from './taste';
import { C } from './theme';

type Props = { days: Record<string, true>; first: string; today: string; width: number; onDay: (d: string) => void };
const One = memo(function One({ month, days, first, today, width, onDay }: Props & { month: string }) {
  const screen = useScreen(), { accent, fill, tint } = useTaste(), [y, m] = month.split('-').map(Number), lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, n = new Date(y, m, 0).getDate(), cell = Math.floor((width - 24) / 7), row = Math.min(54, cell + 4), dot = Math.min(42, cell - 4);
  const flows = (d: string, col: number, side: -1 | 1) => { const e = addDays(d, side); return !!days[d] && !!days[e] && col !== (side < 0 ? 0 : 6) && e.slice(0, 7) === month; };
  return (
    <View style={{ width, paddingHorizontal: (width - cell * 7) / 2, flexDirection: 'row', flexWrap: 'wrap', minHeight: row * 6 }}>
      {Array.from({ length: lead }, (_, i) => <View key={i} style={{ width: cell, height: row }} />)}
      {Array.from({ length: n }, (_, i) => {
        const d = `${month}-${String(i + 1).padStart(2, '0')}`, col = (lead + i) % 7, on = !!days[d], open = d >= first && d <= today, now = d === today;
        return (
          <Pressable key={d} testID={'day-' + d} disabled={!open} onPress={e => { tick(); if (!on) party(spot(e, screen), { n: 32, width: 40, hard: now ? 1 : 0 }); onDay(d); }} accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: !open }} accessibilityLabel={`${now ? 'Today' : longDate(d)}${on ? ', marked' : ''}`} style={{ width: cell, height: row, alignItems: 'center', justifyContent: 'center' }}>
            {([-1, 1] as const).map(side => flows(d, col, side) ? <View key={side} style={{ position: 'absolute', top: (row - dot) / 2, height: dot, left: side < 0 ? 0 : cell / 2, width: cell / 2 + 0.5, backgroundColor: tint }} /> : null)}
            <View style={{ width: dot, height: dot, borderRadius: dot / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? fill : undefined, borderWidth: !on && now ? 2 : 0, borderColor: accent }}><T size={16} exact w={on || now ? 'heavy' : 'bold'} color={on ? '#fff' : now ? accent : open ? C.ink : C.faint}>{i + 1}</T></View>
          </Pressable>
        );
      })}
    </View>
  );
});
/** Marked days; days in a row are joined. Any day since she quit can be marked or cleared with a tap. */
export const Calendar = memo(function Calendar({ save, today, width, onDay }: { save: Save; today: string; width: number; onDay: (d: string) => void }) {
  const { accent } = useTaste(), list = useRef<ScrollViewInstance>(null), months: string[] = [], first = firstDay(save), w = width - 40;
  for (let m = today.slice(0, 7); months.length < 240 && (m >= first.slice(0, 7) || !months.length); m = addDays(m + '-01', -1).slice(0, 7)) months.unshift(m);
  const [at, setAt] = useState(months.at(-1)!), i = Math.max(0, months.indexOf(at)), [y, m] = months[i].split('-').map(Number), here = monthMarks(save, months[i], today), row = rows(save, today), all = months.map(k => ({ k, ...monthMarks(save, k, today) })), total = all.reduce((n, a) => ({ marked: n.marked + a.marked, of: n.of + a.of }), { marked: 0, of: 0 });
  const go = (d: number) => list.current?.scrollTo({ x: (i + d) * w, animated: true }), arrow = (d: -1 | 1) => <Pressable testID={d < 0 ? 'before' : 'after'} disabled={!months[i + d]} onPress={() => go(d)} accessibilityRole="button" accessibilityLabel={d < 0 ? 'Previous month' : 'Next month'} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name={d < 0 ? 'left' : 'right'} width={2.3} color={months[i + d] ? accent : C.faint} /></Pressable>;
  const head = (icon: 'calendar' | 'flame' | 'chart', name: string, value: string, part: number) => <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><Bubble name={icon} full={part >= 1} /><View style={{ flex: 1, gap: 8 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><T size={16} w="heavy">{name}</T><T size={16} w="heavy" color={accent}>{value}</T></View><Bar part={part} /></View></View>;
  return <>
    <Title>Calendar</Title>
    <Rise><Cell style={{ paddingVertical: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 18, paddingRight: 8 }}><T size={21} w="heavy" style={{ flex: 1 }}>{MONTHS[m - 1]} <T size={21} color={C.soft}>{y}</T></T>{arrow(-1)}{arrow(1)}</View>
      <View style={{ flexDirection: 'row', paddingHorizontal: (w - Math.floor((w - 24) / 7) * 7) / 2, marginTop: 6, marginBottom: 4 }}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, k) => <View key={k} style={{ flex: 1 }}><T exact size={13} color={C.soft} center>{d}</T></View>)}</View>
      <ScrollView ref={list} testID="months" horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={32} onContentSizeChange={() => list.current?.scrollTo({ x: i * w, animated: false })} onScroll={e => { const k = months[Math.round(e.nativeEvent.contentOffset.x / w)]; if (k && k !== at) setAt(k); }} style={{ width: w }}>
        {months.map((k, n) => Math.abs(n - i) < 2 ? <One key={k} month={k} days={save.days} first={first} today={today} width={w} onDay={onDay} /> : <View key={k} style={{ width: w }} />)}
      </ScrollView>
    </Cell></Rise>
    <Rise i={1}><Fold id="cal-month" head={head('calendar', MONTHS[m - 1], `${here.marked} of ${here.of}`, here.of ? here.marked / here.of : 0)}><Line name="Marked" value={here.of ? percent(here.marked / here.of) : '0%'} /><Line name="Not marked" value={String(here.of - here.marked)} /></Fold></Rise>
    <Rise i={2}><Fold id="cal-row" head={head('flame', 'Days in a row', String(row.now), row.most ? row.now / row.most : 0)}><Line name="Most in a row" value={String(row.most)} /></Fold></Rise>
    <Rise i={3}><Fold id="cal-all" head={head('chart', 'All months', `${total.marked} of ${total.of}`, total.of ? total.marked / total.of : 0)}>{all.slice(-12).reverse().map(a => <Line key={a.k} name={`${MONTHS[Number(a.k.slice(5)) - 1]} ${a.k.slice(0, 4)}`} value={`${a.marked} of ${a.of}`} />)}</Fold></Rise>
  </>;
});
