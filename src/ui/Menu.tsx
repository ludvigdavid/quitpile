import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { version } from '../../package.json';
import { again, canUndo, habitNow, inWords, key, longest, parts, quitAt, undo, type Save } from '../engine/time';
import { Habits } from './Habits';
import { lookOf, LOOKS } from './looks';
import { shortDate } from './Month';
import { Button, Card, Link, Press, Sheet, T } from './parts';
import { QuitTime } from './QuitTime';
import { C } from './theme';

const TITLES = { list: 'Quitpile', quit: 'When did you quit?', habits: 'What did you smoke?', smoked: 'Start again?' };
export type MenuPage = keyof typeof TITLES;
const row = (last?: boolean) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 58, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line }) as const;
const Row = ({ id, text, value, onPress, last }: { id: string; text: string; value?: string; onPress?: () => void; last?: boolean }) => (
  <Pressable testID={id} onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} style={row(last)}><T size={18} w="heavy" color={onPress && !value ? C.berry : C.ink}>{text}</T>{value ? <T size={17} color={onPress ? C.berry : C.soft} style={{ flexShrink: 1, textAlign: 'right' }}>{value}</T> : null}</Pressable>
);
/** Behind the three dots: everything that is set once. */
export const Menu = ({ page, go, save, now, put }: { page: MenuPage | null; go: (p: MenuPage | null) => void; save: Save; now: number; put: (s: Save) => void }) => {
  const [last, setLast] = useState<MenuPage>('list'); if (page && page !== last) setLast(page); // stays while it closes
  const d = new Date(save.since), ahead = save.since > now, h = habitNow(save), look = lookOf(save.look), close = () => go(null), done = (s: Save) => { put(s); close(); };
  return (
    <Sheet open={!!page} onClose={close} title={TITLES[last]}>
      {last === 'list' ? <>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {LOOKS.map(l => <Press key={l.name} id={'look-' + l.name} label={`${l.name} look`} selected={l === look} onPress={() => put({ ...save, look: l.name })} style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ width: 66, height: 84, borderRadius: 22, borderWidth: 3, borderColor: l === look ? C.ink : 'transparent', padding: 3 }}><View style={{ flex: 1, borderRadius: 15, overflow: 'hidden' }}>{[l.bands[0], l.bands[1], l.bands[2], l.page].map(c => <View key={c} style={{ flex: 1, backgroundColor: c }} />)}</View></View>
            <T size={14} w={l === look ? 'heavy' : 'bold'}>{l.name}</T>
          </Press>)}
        </View>
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          <Row id="quit" text="Quit" value={`${shortDate(key(d))}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`} onPress={() => go('quit')} />
          <Row id="habit" text="Smoked" value={h ? `${h.perDay} a day` : 'Add'} onPress={() => go('habits')} />
          {ahead ? null : <Row id="longest" text="Longest" value={inWords(parts(now - longest(save, now), now))} />}
          {canUndo(save, now) ? <Row id="undo" text="Undo starting again" onPress={() => done(undo(save))} last /> : ahead ? null : <Row id="smoked" text="I smoked" onPress={() => go('smoked')} last />}
        </Card>
        <T size={14} color={C.soft} center>Version {version}. Everything is stored on this phone only.</T>
      </> : last === 'quit' ? <QuitTime at={save.since} now={now} onSave={t => done(quitAt(save, t))} /> : last === 'habits' ? <Habits save={save} put={done} /> : <>
        <T size={17} color={C.soft}>It's up to you. If you start again, your longest time, your days and your savings are kept.</T>
        <Button id="again" text="Start again from now" onPress={() => done(again(save, Date.now()))} />
        <Link id="keep" text="Keep counting" onPress={close} />
      </>}
    </Sheet>
  );
};
