import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { differ, remove, type Reward } from '../engine/rewards';
import type { Save } from '../engine/time';
import { trouble } from '../online';
import type { BetaDoors, There } from '../store';
import { Bubble, Cell } from './Cell';
import { Chips, TextLine } from './inputs';
import { Button, T } from './parts';
import { shownFor, Small, useTest } from './Rewards';
import { useTaste } from './taste';
import { C } from './theme';

/** Keeps her from walking into it, no more. */
export const PIN = '1234';
/** What the two are called. The names are typed in beta and stay on that phone: this code is public. */
export const callOf = (s: Save) => { const me = s.names?.me.trim(), her = s.names?.her.trim(); return { me: me || 'Me', her: her || 'Her', mine: me ? `${me}'s` : 'my', hers: her ? `${her}'s` : 'her' }; };
/** What is in use right now, and a way to change it. The password is asked for once on each phone that may change hers. */
export const useShared = (doors: BetaDoors) => {
  const [there, setThere] = useState<There>(), [pass, setPass] = useState(''), [busy, setBusy] = useState(false), [said, setSaid] = useState(''), look = () => doors.look().then(setThere, e => setSaid(`${trouble(e)} Try again in a while.`));
  useEffect(() => { look(); }, []);
  const run = (act: (pass: string) => Promise<'ok' | 'wrong' | 'short'>, done: () => string) => { setBusy(true); setSaid(''); act(pass.trim()).then(async a => { if (a === 'ok') { setPass(''); setSaid(done()); } else setSaid(a === 'wrong' ? 'Wrong password.' : 'At least 8 characters.'); await look(); }, e => setSaid(`${trouble(e)} Nothing was changed.`)).finally(() => setBusy(false)); };
  return { there, pass, type: (t: string) => { setPass(t); setSaid(''); }, busy, said, hush: () => setSaid(''), run, look, /** Nothing more has to be typed. */ ready: !!there && (there.known || pass.trim().length >= 8) };
};
export const Password = ({ x }: { x: ReturnType<typeof useShared> }) => (!x.there || x.there.known ? null : <>
  <T size={16} w="heavy">{x.there.chosen ? 'Your password for the rewards' : 'Choose a password for the rewards'}</T><TextLine id="reward-pass" text={x.pass} onText={x.type} hint="At least 8 characters" label="Password" max={72} />{x.there.chosen ? null : <T size={14} color={C.soft}>Only someone with it can change the rewards. Write it down.</T>}
</>);
const days = (r: Reward) => `${r.every ? 'Every' : 'After'} ${r.days} ${r.days === 1 ? 'day' : 'days'}`;
/** In place of the choice between the two while hers are locked. */
const Locked = ({ save, put }: { save: Save; put: (s: Save) => void }) => {
  const { accent } = useTaste(), call = callOf(save), [ask, setAsk] = useState(false), [text, setText] = useState(''), [said, setSaid] = useState('');
  const type = (t: string) => { const pin = t.replace(/\D/g, ''); setText(pin); setSaid(''); if (pin === PIN) put({ ...save, locked: undefined }); else if (pin.length > 3) { setText(''); setSaid('Wrong PIN'); } };
  return <><T size={16} w="heavy" center>{`These are ${call.mine} rewards.`}</T>{ask ? <TextLine id="lock-pin" text={text} onText={type} hint="PIN" label="PIN" max={4} digits /> : <View style={{ alignItems: 'center' }}><Small id="unlock" text={`Unlock ${call.hers} rewards`} onPress={() => setAsk(true)} /></View>}{said ? <T size={15} color={accent} center>{said}</T> : null}</>;
};
/** On top of the badges in beta: whose rewards they are, whether what was chosen is in use, and older rewards that have no badge. view is the save that shows: the tester's own or the one that stands in for hers. */
export const Shared = ({ save, view, now, put, change, doors }: { save: Save; view: Save; now: number; put: (s: Save) => void; /** Of the one that shows. */ change: (s: Save) => void; doors: BetaDoors }) => {
  const { accent } = useTaste(), x = useShared(doors), [test, popup] = useTest(), mine = save.who === 'mine' || !!save.locked, call = callOf(save), list = view.rewards ?? [], there = x.there, loaded = !!there && (mine || !!save.hers), n = loaded ? differ(list, mine ? there.mine : there.list) : 0, loose = list.filter(r => !r.badge);
  useEffect(() => { if (there && !save.hers) put({ ...save, hers: there.list }); }, [there]); // the first time, hers are those that are in use
  useEffect(() => { if (n) x.hush(); }, [n]);
  const pick = (v: string) => { x.hush(); put({ ...save, who: v === call.me && call.me !== call.her ? 'mine' : undefined }); };
  return <Cell style={{ padding: 16, gap: 12 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name="gift" /><View style={{ flex: 1 }}><T size={17} w="heavy">Rewards</T><T size={14} color={C.soft}>Tap a badge to choose its reward.</T></View></View>
    {save.locked ? <Locked save={save} put={put} /> : <><Chips items={[call.me, call.her]} value={mine ? call.me : call.her} onPick={pick} />{mine ? <View style={{ alignItems: 'center' }}><Small id="lock" text={`Lock ${call.hers} rewards`} onPress={() => put({ ...save, locked: true })} /></View> : null}</>}
    {loose.map(r => <View key={r.id} style={{ gap: 8 }}><View><T size={16} w="heavy">{days(r)}</T><T size={14} color={C.soft}>Without a badge. Test shows what it is.</T></View><View style={{ flexDirection: 'row', gap: 8 }}><Small id={'test-' + r.id} text="Test" label={`Test the reward ${days(r)}`} onPress={() => test(shownFor(view, r, now))} /><Small id={'remove-' + r.id} text="Remove" label={`Remove the reward ${days(r)}`} onPress={() => change(remove(view, r.id))} /></View></View>)}
    {n ? <><T size={16} w="heavy" color={accent}>{`${n === 1 ? '1 change is' : `${n} changes are`} not in use yet`}</T>{mine ? null : <Password x={x} />}<Button id="reward-share" text={x.busy ? 'One moment' : `Use on ${mine ? call.mine : call.hers} phone`} disabled={x.busy || (!mine && !x.ready)} onPress={() => x.run(p => (mine ? doors.use(list) : doors.share(list, p)), () => (mine ? 'Done. They show on this phone when beta is off.' : `Done. ${call.her === 'Her' ? 'She' : call.her} gets them the next time Quitpile is opened.`))} /></>
      : x.said ? null : <T size={15} color={C.soft} center>{!loaded ? 'Checking what is in use.' : !list.length ? 'There are no rewards yet.' : mine ? 'All of these are in use on this phone.' : `All of these are in use on ${call.hers} phone.`}</T>}
    {there?.off ? <T size={15} color={C.soft} center>Rewards are off for every phone. Turn them on in Settings, under Beta test.</T> : null}
    {x.said ? <T size={15} color={accent} center>{x.said}</T> : null}
    {popup}
  </Cell>;
};
