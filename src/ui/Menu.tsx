import { useEffect, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { version } from '../../package.json';
import { again, canUndo, habitNow, inWords, key, longest, quitAt, undo, type Save } from '../engine/time';
import { Chips } from './inputs';
import { Habits } from './Habits';
import { lookOf, LOOKS } from './looks';
import { shortDate } from './Month';
import { Button, Card, Link, Press, Sheet, T } from './parts';
import { QuitTime } from './QuitTime';
import { fontOf, FONTS, loadFont, PACES, paceOf, type Font, type Pace } from './taste';
import { C } from './theme';

const TITLES = { list: 'Settings', quit: 'When did you quit?', habits: 'What did you smoke?', smoked: 'Start again?' };
export type MenuPage = keyof typeof TITLES;
const row = (last?: boolean) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 58, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line }) as const;
const Row = ({ id, text, value, onPress, last }: { id: string; text: string; value?: string; onPress?: () => void; last?: boolean }) => (
  <Pressable testID={id} onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} style={row(last)}><T size={18} w="heavy" color={onPress && !value ? C.berry : C.ink}>{text}</T>{value ? <T size={17} color={onPress ? C.berry : C.soft} style={{ flexShrink: 1, textAlign: 'right' }}>{value}</T> : null}</Pressable>
);
/** A font shown by itself. Its files are fetched when the settings open. */
const FontChoice = ({ font, on, open, onPick }: { font: Font; on: boolean; open: boolean; onPick: () => void }) => {
  const [here, setHere] = useState(on);
  useEffect(() => { if (open && !here) loadFont(font).then(() => setHere(true), () => {}); }, [open]);
  const big = 30 / font.tall, wide = Math.min(102, (useWindowDimensions().width - 60) / 3);
  return (
    <Press id={'font-' + font.name} label={`${font.name} font`} selected={on} disabled={!here} onPress={onPick} style={{ width: wide, height: 92, borderRadius: 20, borderWidth: 3, borderColor: on ? C.ink : 'transparent', backgroundColor: C.card, alignItems: 'center', overflow: 'hidden' }}>
      <Text maxFontSizeMultiplier={1} style={{ position: 'absolute', top: 48 - big * font.base, fontFamily: font.huge, fontSize: big, lineHeight: big * 1.2, color: C.berry, opacity: here ? 1 : 0 }}>12</Text>
      <Text maxFontSizeMultiplier={1} style={{ position: 'absolute', bottom: 7, fontFamily: font.heavy, fontSize: (wide < 95 ? 12 : 14) * font.scale, lineHeight: 20, color: C.ink, opacity: here ? 1 : 0 }}>{font.name}</Text>
    </Press>
  );
};
/** Everything that is set once. */
export const Menu = ({ page, go, save, now, put }: { page: MenuPage | null; go: (p: MenuPage | null) => void; save: Save; now: number; put: (s: Save) => void }) => {
  const [last, setLast] = useState<MenuPage>('list'); if (page && page !== last) setLast(page); // stays while it closes
  const d = new Date(save.since), ahead = save.since > now, h = habitNow(save), look = lookOf(save.look), close = () => go(null), done = (s: Save) => { put(s); close(); };
  return (
    <Sheet open={!!page} onClose={close} title={TITLES[last]}>
      {last === 'list' ? <>
        <T size={18} w="heavy">Look</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {LOOKS.map(l => <Press key={l.name} id={'look-' + l.name} label={`${l.name} look`} selected={l === look} onPress={() => put({ ...save, look: l.name })} style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ width: 66, height: 70, borderRadius: 22, borderWidth: 3, borderColor: l === look ? C.ink : 'transparent', padding: 3 }}><View style={{ flex: 1, borderRadius: 15, overflow: 'hidden' }}>{[l.bands[0], l.bands[1], l.bands[2], l.page].map(c => <View key={c} style={{ flex: 1, backgroundColor: c }} />)}</View></View>
            <T size={14} w={l === look ? 'heavy' : 'bold'}>{l.name}</T>
          </Press>)}
        </View>
        <T size={18} w="heavy">Font</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', rowGap: 10 }}>{FONTS.map(f => <FontChoice key={f.name} font={f} on={f === fontOf(save.font)} open={!!page} onPick={() => put({ ...save, font: f.name })} />)}</View>
        <T size={18} w="heavy">Movement</T>
        <Chips items={Object.keys(PACES) as Pace[]} value={paceOf(save.pace)} onPick={pace => put({ ...save, pace })} />
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          <Row id="quit" text="Quit" value={`${shortDate(key(d))}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`} onPress={() => go('quit')} />
          <Row id="habit" text="Smoked" value={h ? `${h.perDay} a day` : 'Add'} onPress={() => go('habits')} />
          {ahead ? null : <Row id="longest" text="Longest" value={inWords(longest(save, now))} />}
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
