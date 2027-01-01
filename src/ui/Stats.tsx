import { memo } from 'react';
import { Pressable, View } from 'react-native';
import { costPerDay, habitNow, inWords, longest, money, notSmoked, number, parts, saved, type Save } from '../engine/time';
import type { Look } from './looks';
import { T } from './parts';

const MINUTES = 6; // what one cigarette takes, said on the page because it is a guess
/** What it has given so far. */
export const Stats = memo(function Stats({ save, now, look, width, onHabits }: { save: Save; now: number; look: Look; width: number; onHabits: () => void }) {
  const h = habitNow(save), color = look.on[1];
  if (!h) return <Pressable testID="habits" onPress={onHabits} accessibilityRole="button" style={{ paddingHorizontal: 26, gap: 8 }}><T size={46} w="heavy" color={color} fixed>Money</T><T size={19} color={color}>Tell what you used to smoke, and this shows what you save.</T></Pressable>;
  const total = money(saved(save, now), save.currency), cigs = notSmoked(save, now), hours = (cigs * MINUTES) / 60, best = longest(save, now);
  const line = (big: string, small: string) => <View key={small}><T size={38} w="heavy" color={color} fixed>{big}</T><T size={17} color={color} style={{ marginTop: -3 }}>{small}</T></View>;
  return (
    <View style={{ paddingHorizontal: 26, gap: 22 }}>
      <View><T size={Math.min(84, (width - 52) / (total.length * 0.59))} w="heavy" color={color} fixed>{total}</T><T size={21} w="heavy" color={color}>saved so far</T></View>
      {line(money(costPerDay(h) * 365, save.currency), 'saved in a year')}
      {line(number(cigs), 'cigarettes not smoked')}
      {line(hours < 48 ? `${number(hours)} ${Math.floor(hours) === 1 ? 'hour' : 'hours'}` : `${number(hours / 24)} days`, `not spent smoking, at ${MINUTES} minutes each`)}
      {save.past.length ? line(inWords(parts(now - best, now).slice(0, 2)), 'your longest time') : null}
    </View>
  );
});
