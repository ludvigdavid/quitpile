import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { start, type Save } from '../engine/time';
import { Bubble, Rise } from './Cell';
import { Habits } from './Habits';
import { useInset } from './inset';
import { Mark } from './Mark';
import { Button, Link, Sheet, T } from './parts';
import { QuitTime } from './QuitTime';
import { C } from './theme';

/** The first thing a new user sees, and all there is to set up. */
export const Welcome = ({ now, onStart }: { now: number; onStart: (s: Save) => void }) => {
  const inset = useInset(), [open, setOpen] = useState(false), [last, setLast] = useState<Save | null>(null);
  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: inset.top, paddingBottom: inset.bottom + 14, paddingHorizontal: 24 }]}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 22 }}>
        <Mark size={88} />
        <View><T size={44} w="heavy" fixed>Quitpile</T><T size={19} color={C.soft}>See your smoke-free time grow.</T></View>
        <View style={{ gap: 14 }}>{([['clock', 'Years, months, weeks and days'], ['chart', 'What your body and wallet gain'], ['calendar', 'A calendar of smoke-free days']] as const).map(([icon, text], i) => <Rise key={icon} i={i + 2}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name={icon} /><T size={17} style={{ flexShrink: 1 }}>{text}</T></View></Rise>)}</View>
      </View>
      <Button id="now" text="I quit now" onPress={() => { setLast(start(Date.now())); setOpen(true); }} />
      <View style={{ marginTop: 6 }}><Link id="earlier" text="I have already quit" onPress={() => { setLast(null); setOpen(true); }} /></View>
      <Sheet open={open} onClose={() => setOpen(false)} title={last ? 'What did you smoke?' : 'When did you quit?'}>
        {!last ? <QuitTime at={now} now={now} onSave={t => setLast(start(t))} /> : <><Habits save={last} put={onStart} /><Link id="skip" text="Skip" onPress={() => onStart(last)} /></>}
      </Sheet>
    </View>
  );
};
