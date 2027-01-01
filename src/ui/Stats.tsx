import { memo } from 'react';
import { Pressable, View } from 'react-native';
import { costPerDay, habitNow, inWords, longest, money, notSmoked, number, saved, until, type Save } from '../engine/time';
import type { Look } from './looks';
import { T } from './parts';
import { useTaste } from './taste';

const MINUTES = 6; // what one cigarette takes, said on the page because it is a guess
/** What it has given so far. */
export const Stats = memo(function Stats({ save, at, look, width, height, onHabits }: { save: Save; /** Now, in whole minutes. */ at: number; look: Look; width: number; /** Room for it. */ height: number; onHabits: () => void }) {
  const { font } = useTaste(), now = until(save, at), h = habitNow(save), color = look.on[1], k = Math.max(0.66, Math.min(1.15, height / 560));
  if (!h) return <Pressable testID="habits" onPress={onHabits} accessibilityRole="button" style={{ paddingHorizontal: 26, gap: 8 }}><T size={46} w="heavy" color={color} fixed>Money</T><T size={19} color={color}>Tell what you used to smoke, and this shows what you save.</T></Pressable>;
  const total = money(saved(save, now), save.currency), cigs = notSmoked(save, now), hours = (cigs * MINUTES) / 60;
  const line = (big: string, small: string) => <View key={small}><T size={42 * k} w="heavy" color={color} fixed>{big}</T><T exact size={17 * Math.min(1, k + 0.15)} color={color} style={{ marginTop: -3 }}>{small}</T></View>;
  return (
    <View style={{ paddingHorizontal: 26, gap: 24 * k }}>
      <View><T size={Math.min(96 * k, (width - 52) / (total.length * Math.min(0.59, font.wide)))} w="heavy" color={color} fixed>{total}</T><T exact size={21 * k} w="heavy" color={color}>saved so far</T></View>
      {line(money(costPerDay(h) * 365, save.currency), 'saved in a year')}
      {line(number(cigs), 'cigarettes not smoked')}
      {line(hours < 48 ? `${number(hours)} ${Math.floor(hours) === 1 ? 'hour' : 'hours'}` : `${number(hours / 24)} days`, `not spent smoking, at ${MINUTES} minutes each`)}
      {save.past.length ? line(inWords(longest(save, at).slice(0, 2)), 'your longest time') : null}
    </View>
  );
});
