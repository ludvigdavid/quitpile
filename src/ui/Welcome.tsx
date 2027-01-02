import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { start, type Save } from '../engine/time';
import { words } from '../engine/words';
import { Bubble, Rise } from './Cell';
import { Habits } from './Habits';
import { Icon } from './icons';
import { useInset } from './inset';
import { Mark } from './Mark';
import { Button, Link, Press, Sheet, T } from './parts';
import { QuitTime } from './QuitTime';
import { useTaste } from './taste';

/** The first thing a new user sees, and all there is to set up: what she quit, when, and what it cost. */
export const Welcome = ({ now, onStart }: { now: number; onStart: (s: Save) => void }) => {
  const inset = useInset(), low = useWindowDimensions().height < 560, { tint, accent } = useTaste(), [open, setOpen] = useState(false), [earlier, setEarlier] = useState(false), [quit, setQuit] = useState<Save['quit'] | null>(null), [last, setLast] = useState<Save | null>(null);
  const begin = (before: boolean) => { setEarlier(before); setQuit(null); setLast(null); setOpen(true); }, from = (t: number, q: Save['quit']): Save => ({ ...start(t), ...(q ? { quit: q } : {}) }), pick = (q: Save['quit']) => { setQuit(q); if (!earlier) setLast(from(Date.now(), q)); };
  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: inset.top, paddingBottom: inset.bottom + 14, paddingHorizontal: 24 }]}>
      <View style={{ flex: 1, justifyContent: 'center', gap: low ? 10 : 22 }}>
        <Rise i={-1}><Mark size={low ? 44 : 88} /></Rise>
        <Rise><T size={44} w="heavy" fixed>Quitpile</T><T size={19}>Quit smoking or vaping.</T></Rise>
        <View style={{ gap: low ? 6 : 14 }}>{([['clock', 'Your time, counting up'], ['chart', 'Money and health gains'], ['medal', 'Badges for every step']] as const).map(([icon, text], i) => <Rise key={icon} i={i + 1}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name={icon} /><T size={17} style={{ flexShrink: 1 }}>{text}</T></View></Rise>)}</View>
      </View>
      <Rise i={4}><Button id="now" text="I quit now" onPress={() => begin(false)} /></Rise>
      <Rise i={5} style={{ marginTop: 6 }}><Link id="earlier" text="I have already quit" onPress={() => begin(true)} /></Rise>
      <Sheet open={open} onClose={() => setOpen(false)} title={quit === null ? 'What did you quit?' : last ? words(last).ask : 'When did you quit?'}>
        {quit === null ? <View style={{ flexDirection: 'row', gap: 12 }}>{([[undefined, 'nosmoke', 'Cigarettes'], ['vape', 'novape', 'Vaping']] as const).map(([q, icon, name]) => <View key={name} style={{ flex: 1 }}><Press id={'quit-' + name} label={name} onPress={() => pick(q)} style={{ height: 132, borderRadius: 24, backgroundColor: tint, alignItems: 'center', justifyContent: 'center', gap: 12 }}><Icon name={icon} size={46} width={1.7} color={accent} /><T size={18} w="heavy" color={accent}>{name}</T></Press></View>)}</View>
          : !last ? <QuitTime at={now} now={now} onSave={t => setLast(from(t, quit))} /> : <><Habits save={last} put={onStart} /><Link id="skip" text="Skip" onPress={() => onStart(last)} /></>}
      </Sheet>
    </View>
  );
};
