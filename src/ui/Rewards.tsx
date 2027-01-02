import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { byDays, type Hard } from '../engine/badges';
import { due, nextAt, receive, type Reward } from '../engine/rewards';
import type { Save } from '../engine/time';
import { words } from '../engine/words';
import { Bubble } from './Cell';
import { party, useScreen } from './Confetti';
import { Button, Sheet, T } from './parts';
import { ringing } from './sound';
import { useTaste } from './taste';

/** The pop-up, with confetti and a trumpet when it opens. */
export const Surprise = ({ open, text, days, free, onClose }: { open: boolean; text: string; days: number; /** Smoke-free or Vape-free. */ free: string; onClose: () => void }) => {
  const screen = useScreen(), { accent } = useTaste();
  useEffect(() => { if (open) party({ x: screen.width / 2, y: screen.height * 0.62 }, { n: 100, width: 260, wait: Math.max(350, ringing()), hard: Math.max(2, byDays(days)) as Hard }); }, [open]);
  return <Sheet open={open} onClose={onClose} title="Your reward">
    <View style={{ alignItems: 'center', gap: 14, paddingVertical: 10 }}><Bubble name="gift" full size={104} /><View testID="gift"><T size={28} w="heavy" center>{text}</T></View><T size={16} color={accent} center>For {days} {days === 1 ? 'day' : 'days'} {free.toLowerCase()}. Well done!</T></View>
    <Button id="gift-close" text="Close" onPress={onClose} /></Sheet>;
};
/** Comes up by itself when the days are there, one reward at a time. It counts as opened when she closes it. */
export const Gift = ({ save, now, put }: { save: Save; now: number; put: (s: Save) => void }) => {
  const next = due(save, now)[0], [r, setR] = useState<Reward & { at: number }>(), [open, setOpen] = useState(false), at = next && nextAt(save, next);
  useEffect(() => { if (!next) return; const id = setTimeout(() => { setR({ ...next, at }); setOpen(true); }, 900); return () => clearTimeout(id); }, [next?.id, at]); // after the confetti from the button
  const close = () => { setOpen(false); if (r) put(receive(save, r.id, now)); };
  return r ? <Surprise open={open} text={r.text} days={r.at} free={words(save).free} onClose={close} /> : null;
};
