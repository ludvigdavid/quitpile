import { View } from 'react-native';
import { bestStreak, costPerDay, freeDays, habitOn, money, streak, type Save, type Status } from '../engine/savings';
import { feel } from '../native/feel';
import { Month } from '../ui/Month';
import { Card, Page, T } from '../ui/parts';
import { C } from '../ui/theme';

export const CalendarScreen = ({ save, today, setDay }: { save: Save; today: string; setDay: (d: string, s: Status | null) => void }) => {
  const free = freeDays(save, today);
  return (
    <Page title="Calendar">
      <Card style={{ padding: 14 }}>
        <Month at={today} min={save.quitDate < today ? save.quitDate : today} max={today} onDay={d => { if (d < save.quitDate) return; feel.tap(save); setDay(d, save.days[d] ? null : 'free'); }}
          cell={d => (d < save.quitDate || d > today ? { color: C.soft } : save.days[d] ? { bg: C.rose, color: C.ink, label: 'smoke-free' } : { ring: d === today ? C.rose : undefined, color: C.ink, label: 'empty' })}
          foot={m => { const f = free.filter(d => d.startsWith(m)); return <T size={15} w="bold" color={C.soft} center style={{ marginBottom: 6 }}>{f.length} smoke-free {f.length === 1 ? 'day' : 'days'}, {money(f.reduce((a, d) => a + costPerDay(habitOn(save, d)), 0), save.currency)}</T>; }} />
      </Card>
      <T size={15} color={C.soft} center>Tap a day to fill it in or clear it.</T>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {([[streak(save, today) === 1 ? 'day in a row' : 'days in a row', streak(save, today)], ['longest in a row', bestStreak(save, today)]] as [string, number][]).map(([t, n]) => <Card key={t} style={{ flex: 1, gap: 0 }}><T size={28} w="heavy" color={C.berry}>{n}</T><T size={15} color={C.soft}>{t}</T></Card>)}
      </View>
    </Page>
  );
};
