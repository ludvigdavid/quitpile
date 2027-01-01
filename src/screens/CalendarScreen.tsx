import { useState } from 'react';
import { View } from 'react-native';
import { bestStreak, costPerDay, freeDays, habitOn, money, streak, type Save, type Status } from '../engine/savings';
import { longDate, Month } from '../ui/Month';
import { Button, Card, Link, Page, Sheet, T } from '../ui/parts';
import { C } from '../ui/theme';

export const CalendarScreen = ({ save, today, setDay }: { save: Save; today: string; setDay: (d: string, s: Status | null) => void }) => {
  const [day, setOpen] = useState<string | null>(null);
  const [last, setLast] = useState(today); // keeps the text while the sheet fades out
  const open = (d: string) => { setLast(d); setOpen(d); };
  const pick = (s: Status | null) => { setDay(last, s); setOpen(null); };
  const free = freeDays(save, today), now = save.days[last], worth = money(costPerDay(habitOn(save, last)), save.currency);
  return (
    <Page title="Calendar">
      <Card style={{ padding: 14 }}>
        <Month at={today} min={save.quitDate < today ? save.quitDate : today} max={today} onDay={open}
          cell={d => {
            if (d < save.quitDate || d > today) return { color: C.soft };
            if (save.days[d] === 'free') return { bg: C.berry, color: '#fff', label: 'smoke-free' };
            if (save.days[d] === 'slip') return { ring: C.rose, color: C.soft, label: 'smoked' };
            return { ring: C.berry, dashed: true, color: C.berry, label: 'no answer yet' };
          }}
          foot={m => { const f = free.filter(d => d.startsWith(m)); return <T size={15} w="bold" color={C.soft} center style={{ marginBottom: 6 }}>{f.length} smoke-free {f.length === 1 ? 'day' : 'days'}, {money(f.reduce((a, d) => a + costPerDay(habitOn(save, d)), 0), save.currency)}</T>; }} />
      </Card>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18 }}>
        {[['Smoke-free', { backgroundColor: C.berry }], ['Smoked', { borderWidth: 2, borderColor: C.rose }], ['No answer', { borderWidth: 2, borderColor: C.berry, borderStyle: 'dashed' as const }]].map(([t, st]) => (
          <View key={t as string} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><View style={[{ width: 16, height: 16, borderRadius: 8 }, st as object]} /><T size={14} color={C.soft}>{t as string}</T></View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {[['Streak now', streak(save, today)], ['Longest streak', bestStreak(save, today)]].map(([t, n]) => <Card key={t} style={{ flex: 1, gap: 2 }}><T size={15} color={C.soft}>{t}</T><T size={26} w="heavy">{n} {n === 1 ? 'day' : 'days'}</T></Card>)}
      </View>
      <Sheet open={!!day} onClose={() => setOpen(null)} title={longDate(last)}>
        <T size={16} color={C.soft}>{now === 'free' ? `Smoke-free, ${worth} saved.` : now === 'slip' ? 'You smoked this day.' : 'No answer yet.'}</T>
        <View style={{ gap: 12 }}>
          {now !== 'free' && <Button id="day-free" text="I was smoke-free" onPress={() => pick('free')} />}
          {now !== 'slip' && <Button id="day-slip" quiet text="I smoked" onPress={() => pick('slip')} />}
          <Link text="Close" onPress={() => setOpen(null)} />
        </View>
      </Sheet>
    </Page>
  );
};
