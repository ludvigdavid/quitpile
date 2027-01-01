import { memo, useRef } from 'react';
import { Pressable, ScrollView, View, type ScrollViewInstance, type ViewStyle } from 'react-native';
import { addDays, type Save } from '../engine/savings';
import { C } from './theme';

export const STRIP = 30;
const SHOWN = 180; // older days are in the calendar
const LOOK = {
  free: { backgroundColor: C.berry }, slip: { borderWidth: 1.5, borderColor: C.rose }, none: { backgroundColor: C.line },
  today: { borderWidth: 2, borderColor: C.berry },
} satisfies Record<string, ViewStyle>;

/** The running calendar: one dot per day from the top left, ending with today, and a little more room before each Monday. Opens the calendar. */
export const Strip = memo(function Strip({ days, from, today, onPress }: { days: Save['days']; from: string; today: string; onPress: () => void }) {
  const list = useRef<ScrollViewInstance>(null), all: string[] = [];
  for (let d = today; d >= from && all.length < SHOWN; d = addDays(d, -1)) all.unshift(d);
  return (
    <ScrollView ref={list} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, height: STRIP }} onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}>
      <Pressable testID="strip" onPress={onPress} accessibilityRole="button" accessibilityLabel="Your days. Opens the calendar." style={{ flexDirection: 'row', alignItems: 'center', height: STRIP, paddingHorizontal: 22 }}>
        {all.map((d, i) => <View key={d} style={[{ width: 11, height: 11, borderRadius: 6, marginLeft: !i ? 0 : new Date(d + 'T12:00').getDay() === 1 ? 12 : 5 }, LOOK[days[d] ?? (d === today ? 'today' : 'none')]]} />)}
      </Pressable>
    </ScrollView>
  );
});
