import { memo, useRef } from 'react';
import { Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { addDays, parse, type Save } from '../engine/savings';
import { longDate } from './Month';
import { T } from './parts';
import { C } from './theme';

export const WEEK = 66;
const SHOWN = 26, LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']; // older weeks are in the calendar
const monday = (d: string) => addDays(d, -((parse(d).getDay() + 6) % 7));

/** One week at a time along the top, this week first and earlier ones by swiping. An empty day that has passed can be filled in with a tap; everything else opens the calendar. */
export const Week = memo(function Week({ days, from, today, width, onFill, onOpen }: { days: Save['days']; from: string; today: string; width: number; onFill: (day: string) => void; onOpen: () => void }) {
  const list = useRef<ScrollViewInstance>(null), first = monday(from < today ? from : today), weeks: string[] = [];
  for (let w = monday(today); w >= first && weeks.length < SHOWN; w = addDays(w, -7)) weeks.unshift(w);
  return (
    <ScrollView ref={list} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, height: WEEK, width }} onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}>
      {weeks.map(w => (
        <View key={w} style={{ width, height: WEEK, flexDirection: 'row', paddingHorizontal: 12 }}>
          {LETTERS.map((letter, i) => {
            const d = addDays(w, i), free = days[d] === 'free' && d >= from && d <= today, now = d === today, counts = d >= from && d <= today, empty = counts && !free && !now;
            return (
              <Pressable key={d} testID={'week-' + d} onPress={() => (empty ? onFill(d) : onOpen())} accessibilityRole="button" accessibilityLabel={`${now ? 'Today' : longDate(d)}${free ? ', smoke-free' : empty ? ', empty. Tap to fill in as smoke-free' : ''}`} style={{ flex: 1, alignItems: 'center', gap: 5 }}>
                <T size={now ? 11 : 12} w={now ? 'heavy' : 'bold'} color={now ? C.ink : C.soft} style={{ lineHeight: 16 }}>{now ? 'TODAY' : letter}</T>
                <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: free ? C.rose : now ? C.card : undefined }}>
                  <T size={17} w={now ? 'heavy' : 'bold'} color={C.ink} style={counts ? undefined : { opacity: 0.35 }}>{Number(d.slice(8))}</T>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
});
