import { useState } from 'react';
import { View } from 'react-native';
import { add, change, countdown, fromMessage, LONGEST, message, MOST_DAYS, nextAt, opened, remove, reward, type Reward } from '../engine/rewards';
import { wholeDays, type Save } from '../engine/time';
import { words } from '../engine/words';
import type { BetaDoors } from '../store';
import { Chips, Stepper, TextLine } from './inputs';
import { Button, Link, Press, T } from './parts';
import { Surprise } from './Rewards';
import { send } from './send';
import { useTaste } from './taste';
import { C } from './theme';

const PIN = '1234'; // keeps her from walking into it, no more
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`, KINDS = ['Once', 'Repeats'] as const;
const Rule = () => <View style={{ height: 1, backgroundColor: C.line }} />, Small = ({ id, text, label, onPress }: { id: string; text: string; label: string; onPress: () => void }) => <Press id={id} label={label} onPress={onPress} style={{ height: 40, borderRadius: 20, paddingHorizontal: 15, justifyContent: 'center', backgroundColor: C.field }}><T size={14} color={C.quiet}>{text}</T></Press>;
/** The door to beta. A reward that came in a message can be pasted in the same place. */
const Door = ({ save, now, put, doors }: Props) => {
  const { accent } = useTaste(), [text, setText] = useState(''), [said, setSaid] = useState('');
  const type = (t: string) => {
    const pin = t.trim(); setSaid(''); setText(t); if (pin === PIN) { doors.enter(save).catch(() => setSaid('That did not work. Try again.')); return; }
    const found = fromMessage(t); if (found.length) { const s = found.reduce((a, r) => add(a, r, now), save), n = (s.rewards?.length ?? 0) - (save.rewards?.length ?? 0); if (n) put(s); setSaid(n ? (n > 1 ? `${n} surprises added. They show on the counter.` : 'Surprise added. It shows on the counter.') : 'This one is here already.'); setText(''); }
    else if (/^\d{4}$/.test(pin)) { setSaid('Wrong PIN'); setText(''); } else if (pin.length > 8) setSaid('Copy the whole message and paste it again.');
  };
  return <>
    <T size={16} color={C.soft}>For trying out new things before they are ready. If someone sent you a message for Quitpile, paste it here.</T>
    <TextLine id="beta-pin" text={text} onText={type} hint="PIN or message" label="PIN or message" />
    {said ? <T size={15} color={accent} center>{said}</T> : null}
  </>;
};
/** Writes a new reward or changes one. */
const Form = ({ save, now, old, onSave, onTest, onClose }: { save: Save; now: number; old?: Reward; onSave: (r: Reward) => void; onTest: (r: Reward) => void; onClose: () => void }) => {
  const { accent } = useTaste(), [text, setText] = useState(old?.text ?? ''), [at, setAt] = useState(old?.days ?? 30), [kind, setKind] = useState<(typeof KINDS)[number]>(old?.every ? 'Repeats' : 'Once'), [said, setSaid] = useState(''), every = kind === 'Repeats', r = reward(at, text, every), free = words(save).free.toLowerCase(), have = wholeDays(save, now), sample = reward(at, 'x', every)!, then = add({ ...save, rewards: [] }, sample, now), first = nextAt(then, then.rewards![0]);
  return <>
    <T size={17} w="heavy">{old ? 'Change the reward' : 'New reward'}</T>
    <TextLine id="reward-text" text={text} onText={setText} hint="A massage" label="Reward" max={LONGEST} />
    <Chips items={KINDS} value={kind} onPick={setKind} />
    <View style={{ gap: 6 }}><T size={16} center>{every ? `Every this many ${free} days` : `After this many ${free} days`}</T><Stepper id="reward-days" value={at} max={MOST_DAYS} onChange={setAt} /><T size={14} color={C.soft} center>{`This phone is at ${days(have)}. ${first <= have ? 'Opens right away.' : `Opens in ${days(first - have)}.`}`}</T></View>
    <Button id="reward-save" text="Save" disabled={!r} onPress={() => { if (r) onSave(r); }} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}><Small id="reward-test" text="Test the pop-up" label="Test the pop-up" onPress={() => onTest(r ?? reward(at, 'A massage', every)!)} /><Small id="reward-send" text="Send" label="Send to another phone" onPress={() => { if (!r) { setSaid('Write the reward first.'); return; } send(message(r)).then(x => { if (x !== 'no') setSaid(x === 'copied' ? 'Copied. Paste it in a message.' : 'Sent. The message hides what it is.'); }); }} /><Small id="reward-cancel" text="Cancel" label="Cancel" onPress={onClose} /></View>
    {said ? <T size={15} color={accent} center>{said}</T> : null}
  </>;
};
const Menu = ({ save, now, put, doors }: Props) => {
  const { accent } = useTaste(), [edit, setEdit] = useState<string>(), [test, setTest] = useState<{ text: string; days: number }>(), [open, setOpen] = useState(false), [said, setSaid] = useState(''), all = [...(save.rewards ?? [])].sort((a, b) => nextAt(save, a) - nextAt(save, b)), old = all.find(r => r.id === edit);
  const play = (r: Reward) => { setTest({ text: r.text, days: nextAt(save, r) }); setOpen(true); }, keep = (s: Save) => { put(s); setSaid(''); };
  return <>
    <T size={16} color={C.soft}>You are using a copy, so you can change anything. Your real days, badges and money stay as they are.</T>
    <Rule />
    {edit ? <Form key={edit} save={save} now={now} old={old} onSave={r => { keep(old ? change(save, old.id, r, now) : add(save, r, now)); setEdit(undefined); }} onTest={play} onClose={() => setEdit(undefined)} /> : <>
      <T size={17} w="heavy">Rewards</T>
      {all.map(r => { const had = opened({ ...save, rewards: [r] }).length; return <View key={r.id} style={{ gap: 8 }}>
        <View><T size={16} w="heavy">{r.text}</T><T size={14} color={C.soft}>{`${r.every ? `Every ${days(r.days)}` : `After ${days(r.days)}`}. ${!r.every && had ? 'Opened.' : `${countdown(save, r, now)}.`}`}</T></View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Small id={'test-' + r.id} text="Test" label={`Test ${r.text}`} onPress={() => play(r)} /><Small id={'change-' + r.id} text="Change" label={`Change ${r.text}`} onPress={() => setEdit(r.id)} /><Small id={'remove-' + r.id} text="Remove" label={`Remove ${r.text}`} onPress={() => keep(remove(save, r.id))} /></View>
      </View>; })}
      <Link id="reward-new" text="Add a reward" onPress={() => setEdit('new')} />
      <Rule />
      <Button id="reward-publish" text="Use these for real" onPress={() => { doors.publish(save.rewards ?? []).then(() => setSaid(all.length ? 'Done. They count down in the real app on this phone, without showing what they are.' : 'Done. There are no rewards in the real app now.'), () => setSaid('That did not work. Try again.')); }} />
      {said ? <T size={15} color={accent} center>{said}</T> : null}
      <Link id="beta-off" text="Turn off beta" onPress={() => { doors.leave(save).catch(() => setSaid('That did not work. Try again.')); }} />
      <T size={14} color={C.soft} center>The rewards you wrote are kept in here for next time.</T>
    </>}
    {test ? <Surprise open={open} text={test.text} days={test.days} free={words(save).free} onClose={() => setOpen(false)} /> : null}
  </>;
};
type Props = { save: Save; now: number; put: (s: Save) => void; doors: BetaDoors };
/** In Settings. What is new and not ready for her shows only in here, and works on a copy. */
export const Beta = (p: Props) => (p.save.beta ? <Menu {...p} /> : <Door {...p} />);
