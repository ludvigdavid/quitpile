import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { start, type Save } from '../engine/time';
import { Habits } from './Habits';
import { useInset } from './inset';
import { Button, Link, Sheet, T } from './parts';
import { QuitTime } from './QuitTime';
import { C } from './theme';

/** The first thing a new user sees, and all there is to set up. */
export const Welcome = ({ now, onStart }: { now: number; onStart: (s: Save) => void }) => {
  const inset = useInset(), v = useRef(new Animated.Value(0)).current, [open, setOpen] = useState(false), [last, setLast] = useState<Save | null>(null);
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }).start(); }, [v]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: v, paddingTop: inset.top, paddingBottom: inset.bottom + 18, paddingHorizontal: 26 }]}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 10, paddingBottom: 30 }}>
        <T size={60} w="heavy" color={C.light} fixed>Quitpile</T>
        <T size={23} color={C.light}>See how long you have been smoke-free.</T>
      </View>
      <Button id="now" text="I quit now" onPress={() => { setLast(start(Date.now())); setOpen(true); }} />
      <View style={{ marginTop: 6 }}><Link id="earlier" text="I have already quit" onPress={() => { setLast(null); setOpen(true); }} /></View>
      <Sheet open={open} onClose={() => setOpen(false)} title={last ? 'What did you smoke?' : 'When did you quit?'}>
        {!last ? <QuitTime at={now} now={now} onSave={t => setLast(start(t))} /> : <>
          <Habits save={last} put={onStart} /><Link id="skip" text="Skip" onPress={() => onStart(last)} />
        </>}
      </Sheet>
    </Animated.View>
  );
};
