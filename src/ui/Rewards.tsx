import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { byDays, type Hard } from '../engine/badges';
import { add, countdown, due, fromMessage, LONGEST, message, MOST_DAYS, receive, remove, reward, waiting, type Reward } from '../engine/rewards';
import { wholeDays, type Save } from '../engine/time';
import { words } from '../engine/words';
import { Bubble } from './Cell';
import { party, useScreen } from './Confetti';
import { Stepper, TextLine } from './inputs';
import { Button, Link, Press, Sheet, T } from './parts';
import { send } from './send';
import { ringing } from './sound';
import { useTaste } from './taste';
import { C } from './theme';

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
/** In Settings: write a reward for another phone or this one, or paste one that came in a message. */
export const Rewards = ({ save, now, put }: { save: Save; now: number; put: (s: Save) => void }) => {
  const { accent } = useTaste(), [text, setText] = useState(''), [at, setAt] = useState(30), [paste, setPaste] = useState(''), [said, setSaid] = useState(''), [told, setTold] = useState(''), r = reward(at, text), free = words(save).free.toLowerCase(), have = wholeDays(save, now), all = waiting(save);
  const wrote = (note: string) => { setText(''); setSaid(note); }, take = (t: string) => {
    setPaste(t); setTold(''); if (!t.trim()) return; const found = fromMessage(t); if (!found.length) { setTold('No reward found in this text. Copy the whole message.'); return; }
    const s = found.reduce(add, save), n = (s.rewards?.length ?? 0) - (save.rewards?.length ?? 0); setPaste(''); setTold(n ? (n > 1 ? `${n} rewards added.` : 'Reward added. What it is stays a surprise.') : 'This reward is here already.'); if (n) put(s);
  };
  return <>
    {all.map(x => <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flex: 1 }}><T size={16} w="heavy">{countdown(save, x, now)}</T><T size={14} color={C.soft}>Opens after {days(x.days)}</T></View><Press id={'remove-' + x.id} label={`Remove the reward after ${days(x.days)}`} onPress={() => put(remove(save, x.id))} style={{ height: 40, borderRadius: 20, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: C.field }}><T size={14} color={C.quiet}>Remove</T></Press></View>)}
    {all.length ? <View style={{ height: 1, backgroundColor: C.line }} /> : null}
    <T size={17} w="heavy">Write a reward</T>
    <TextLine id="reward-text" text={text} onText={t => { setText(t); setSaid(''); }} hint="A massage" label="Reward" max={LONGEST} />
    <View style={{ gap: 6 }}><T size={16} center>Opens after this many {free} days</T><Stepper id="reward-days" value={at} max={MOST_DAYS} onChange={setAt} /><T size={14} color={C.soft} center>This phone is at {days(have)} now.</T></View>
    <Button id="reward-send" text="Send to another phone" disabled={!r} onPress={() => { if (r) send(message(r)).then(x => { if (x !== 'no') wrote(x === 'copied' ? 'Copied. Paste it in a message.' : 'Sent. The message hides what it is.'); }); }} />
    <Link id="reward-save" text="Save on this phone" onPress={() => { if (!r) { setSaid('Write the reward first.'); return; } put(add(save, r)); wrote('Saved. Only the days left are shown.'); }} />
    {said ? <T size={15} color={accent} center>{said}</T> : null}
    <View style={{ height: 1, backgroundColor: C.line }} />
    <T size={17} w="heavy">Got a reward in a message?</T>
    <TextLine id="reward-paste" text={paste} onText={take} hint="Paste the message here" label="Message with a reward" />
    {told ? <T size={15} color={accent} center>{told}</T> : null}
  </>;
};
/** Comes up by itself when the days are there, one reward at a time. It counts as opened when she closes it. */
export const Gift = ({ save, now, put }: { save: Save; now: number; put: (s: Save) => void }) => {
  const screen = useScreen(), next = due(save, now)[0], [r, setR] = useState<Reward>(), [open, setOpen] = useState(false), { accent } = useTaste();
  useEffect(() => { if (!next) return; const id = setTimeout(() => { setR(next); setOpen(true); }, 900); return () => clearTimeout(id); }, [next?.id]); // after the confetti from the button
  useEffect(() => { if (open && r) party({ x: screen.width / 2, y: screen.height * 0.62 }, { n: 100, width: 260, wait: Math.max(350, ringing()), hard: Math.max(2, byDays(r.days)) as Hard }); }, [open]);
  const close = () => { setOpen(false); if (r) put(receive(save, r.id, now)); };
  return <Sheet open={open && !!r} onClose={close} title="Your reward">{r ? <>
    <View style={{ alignItems: 'center', gap: 14, paddingVertical: 10 }}><Bubble name="gift" full size={104} /><View testID="gift"><T size={28} w="heavy" center>{r.text}</T></View><T size={16} color={accent} center>For {days(r.days)} {words(save).free.toLowerCase()}. Well done!</T></View>
    <Button id="gift-close" text="Close" onPress={close} /></> : null}</Sheet>;
};
