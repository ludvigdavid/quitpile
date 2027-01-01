import { useState } from 'react';
import { View } from 'react-native';
import { addDays, key, moment } from '../engine/time';
import { longDate, Month } from './Month';
import { Button, Press, T } from './parts';
import { useTaste } from './taste';
import { C } from './theme';

const two = (n: number) => String(n).padStart(2, '0');
const Turn = ({ value, of, step, onChange, name }: { value: number; of: number; step: number; onChange: (n: number) => void; name: string }) => {
  const { accent, tint } = useTaste(), key = (sign: string, d: number) => <Press label={`${d > 0 ? 'Later' : 'Earlier'} ${name}`} onPress={() => onChange((((Math.round(value / step) * step + d) % of) + of) % of)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}><T size={24} w="heavy" color={accent} center style={{ lineHeight: 30 }}>{sign}</T></Press>;
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>{key('−', -step)}<T size={26} w="heavy" center style={{ minWidth: 40 }}>{two(value)}</T>{key('+', step)}</View>;
};
/** Picks the day and the time she quit. */
export const QuitTime = ({ at, now, onSave }: { at: number; now: number; onSave: (t: number) => void }) => {
  const { accent, tint } = useTaste(), d = new Date(at), today = key(new Date(now)), [day, setDay] = useState(key(d)), [hour, setHour] = useState(d.getHours()), [minute, setMinute] = useState(d.getMinutes());
  return <>
    <View><Month at={day} min="1950-01-01" max={addDays(today, 60)} onDay={setDay} cell={k => (k === day ? { bg: accent, color: '#fff', label: 'chosen' } : { ring: k === today ? tint : undefined, color: C.ink })} /></View>
    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 }}><Turn name="hour" value={hour} of={24} step={1} onChange={setHour} /><T size={26} w="heavy">:</T><Turn name="minute" value={minute} of={60} step={5} onChange={setMinute} /></View>
    <Button id="save" text={day === today ? 'Count from today' : `Count from ${longDate(day)}`} onPress={() => onSave(moment(day, hour, minute))} />
  </>;
};
