import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { add, change, badgeOf, countdown, daysTo, fromMessage, LONGEST, message, MOST_DAYS, nextAt, remove, reward, withBadge, type Reward } from '../engine/rewards';
import { wholeDays, type Save } from '../engine/time';
import { words } from '../engine/words';
import { online, trouble } from '../online';
import type { BetaDoors } from '../store';
import { Chips, Stepper, TextLine } from './inputs';
import { Button, Link, T } from './parts';
import { shownFor, Small, useTest } from './Rewards';
import { send } from './send';
import { useTaste } from './taste';
import { C } from './theme';

const PIN = '1234'; // keeps her from walking into it, no more
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`, KINDS = ['Once', 'Repeats'] as const;
const Rule = () => <View style={{ height: 1, backgroundColor: C.line }} />;
/** The door to beta. A reward that came in a message can be pasted in the same place. */
const Door = ({ save, now, put, doors }: Props) => {
  const { accent } = useTaste(), [text, setText] = useState(''), [said, setSaid] = useState('');
  const type = (t: string) => {
    const pin = t.trim(); setSaid(''); setText(t); if (pin === PIN) { doors.enter(save).catch(() => setSaid('That did not work. Try again.')); return; }
    const found = fromMessage(t); if (found.length) { const s = found.reduce((a, r) => add(a, r, now), save), n = new Set(found.filter(r => !save.rewards?.some(x => x.id === r.id)).map(r => r.id)).size; if (n) put(s); setSaid(n ? (n > 1 ? `${n} surprises added. They show on the counter.` : 'Surprise added. It shows on the counter.') : 'This one is here already.'); setText(''); }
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
  const { accent } = useTaste(), [text, setText] = useState(old?.text ?? ''), [at, setAt] = useState(old?.days ?? 30), [kind, setKind] = useState<(typeof KINDS)[number]>(old?.every ? 'Repeats' : 'Once'), [said, setSaid] = useState(''), every = kind === 'Repeats', b = old?.badge, r = b ? withBadge(b, text) : reward(at, text, every), free = words(save).free.toLowerCase(), have = wholeDays(save, now), sample = reward(Math.max(1, at), 'x', every)!, then = add({ ...save, rewards: [] }, sample, now), first = nextAt(then, then.rewards![0]);
  return <>
    <T size={17} w="heavy">{old ? 'Change the reward' : 'New reward'}</T>
    <TextLine id="reward-text" text={text} onText={setText} hint="A massage" label="Reward" max={LONGEST} />
    {b ? null : <><Chips items={KINDS} value={kind} onPick={setKind} />
    <View style={{ gap: 6 }}><T size={16} center>{every ? `Every this many ${free} days` : `After this many ${free} days`}</T><Stepper id="reward-days" value={at} max={MOST_DAYS} onChange={setAt} /><T size={14} color={C.soft} center>{`This phone is at ${days(have)}. ${first <= have ? 'Opens right away.' : `Opens in ${days(first - have)}.`}`}</T></View></>}
    <Button id="reward-save" text="Save" disabled={!r} onPress={() => { if (r) onSave(r); }} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}><Small id="reward-test" text="Test the pop-up" label="Test the pop-up" onPress={() => onTest(r ?? (b ? withBadge(b, 'A massage')! : reward(at, 'A massage', every)!))} /><Small id="reward-send" text="Send" label="Send to another phone" onPress={() => { if (!r) { setSaid('Write the reward first.'); return; } send(message(r)).then(x => { if (x !== 'no') setSaid(x === 'copied' ? 'Copied. Paste it in a message.' : 'Sent. The message hides what it is.'); }); }} /><Small id="reward-cancel" text="Cancel" label="Cancel" onPress={onClose} /></View>
    {said ? <T size={15} color={accent} center>{said}</T> : null}
  </>;
};
/** Gives every phone the rewards. The password is asked for once on each phone that may do it. */
const Share = ({ save, doors }: { save: Save; doors: BetaDoors }) => {
  const { accent } = useTaste(), [pass, setPass] = useState(''), [has, setHas] = useState<{ known: boolean; chosen: boolean }>(), [busy, setBusy] = useState(false), [said, setSaid] = useState(''), list = save.rewards ?? [], look = () => { doors.password().then(setHas, e => setSaid(`${trouble(e)} Try again in a while.`)); };
  useEffect(look, []);
  const go = () => { setBusy(true); setSaid(''); doors.share(list, pass.trim()).then(a => { setSaid(a === 'ok' ? (list.length ? 'Done. Every phone gets these the next time Quitpile is opened.' : 'Done. There are no rewards on any phone now.') : a === 'wrong' ? 'Wrong password.' : 'At least 8 characters.'); if (a === 'ok') setPass(''); look(); }, e => setSaid(`${trouble(e)} Nothing was changed.`)).finally(() => setBusy(false)); };
  return <>
    {has && !has.known ? <><T size={16} w="heavy">{has.chosen ? 'Your password for the rewards' : 'Choose a password for the rewards'}</T><TextLine id="reward-pass" text={pass} onText={t => { setPass(t); setSaid(''); }} hint="At least 8 characters" label="Password" max={72} />{has.chosen ? null : <T size={14} color={C.soft}>Only someone with it can change the rewards. Write it down.</T>}</> : null}
    <Button id="reward-share" text={busy ? 'One moment' : 'Use on all phones'} disabled={busy || !has || (!has.known && pass.trim().length < 8)} onPress={go} />
    {said ? <T size={15} color={accent} center>{said}</T> : null}
  </>;
};
const Menu = ({ save, now, put, doors, onBadges }: Props) => {
  const { accent } = useTaste(), [edit, setEdit] = useState<string>(), [test, popup] = useTest(), [said, setSaid] = useState(''), all = [...(save.rewards ?? [])].sort((a, b) => (daysTo(save, a, now) < daysTo(save, b, now) ? -1 : 1)), old = all.find(r => r.id === edit), toSend = all.filter(r => r.every || !r.log?.length);
  const play = (r: Reward) => test(shownFor(save, r, now)), keep = (s: Save) => { put(s); setSaid(''); };
  return <>
    <T size={16} color={C.soft}>You are using a copy, so you can change anything. Your real days, badges and money stay as they are.</T>
    <Rule />
    {edit ? <Form key={edit} save={save} now={now} old={old} onSave={r => { keep(old ? change(save, old.id, r, now) : add(save, r, now)); setEdit(undefined); }} onTest={play} onClose={() => setEdit(undefined)} /> : <>
      <T size={17} w="heavy">Rewards</T>
      {all.map(r => { const had = !!r.log?.length; return <View key={r.id} style={{ gap: 8 }}>
        <View><T size={16} w="heavy">{r.text}</T><T size={14} color={C.soft}>{`${r.badge ? `With the badge ${badgeOf(save, r, now)?.name ?? 'that is not here'}` : r.every ? `Every ${days(r.days)}` : `After ${days(r.days)}`}. ${!r.every && had ? 'Opened.' : `${countdown(save, r, now)}.`}`}</T></View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Small id={'test-' + r.id} text="Test" label={`Test ${r.text}`} onPress={() => play(r)} /><Small id={'change-' + r.id} text="Change" label={`Change ${r.text}`} onPress={() => setEdit(r.id)} /><Small id={'remove-' + r.id} text="Remove" label={`Remove ${r.text}`} onPress={() => keep(remove(save, r.id))} /></View>
      </View>; })}
      <T size={15} color={C.soft}>Tap a badge to give it a reward.</T>
      <Button id="reward-badges" text="Go to the badges" onPress={onBadges} />
      <Link id="reward-new" text="Add one without a badge" onPress={() => setEdit('new')} />
      <Rule />
      {online ? <Share save={save} doors={doors} /> : <>
      <Button id="reward-publish" text="Use on this phone" onPress={() => { doors.publish(save.rewards ?? []).then(() => setSaid(all.length ? 'Done. Turn off beta to see them count down in the real app on this phone.' : 'Done. There are no rewards in the real app on this phone now.'), () => setSaid('That did not work. Try again.')); }} />
      <Button id="reward-send-all" text="Send to another phone" disabled={!toSend.length} onPress={() => { send(message(...toSend)).then(x => { if (x !== 'no') setSaid(x === 'copied' ? 'Copied. Paste it in a message.' : 'Sent. Paste the whole message on the other phone, where you typed the PIN here.'); }); }} />
      <T size={14} color={C.soft} center>Each phone has its own rewards. The same goes for Quitpile in Safari and on the Home Screen of one phone.</T>
      </>}
      {said ? <T size={15} color={accent} center>{said}</T> : null}
      <Link id="beta-off" text="Turn off beta" onPress={() => { doors.leave(save).catch(() => setSaid('That did not work. Try again.')); }} />
      <T size={14} color={C.soft} center>The rewards you wrote are kept in here for next time.</T>
    </>}
    {popup}
  </>;
};
type Props = { save: Save; now: number; put: (s: Save) => void; doors: BetaDoors; onBadges: () => void };
/** In Settings. What is new and not ready for her shows only in here, and works on a copy. */
export const Beta = (p: Props) => (p.save.beta ? <Menu {...p} /> : <Door {...p} />);
