import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { told } from '../engine/items';
import { countdown, differ, remove, type Reward } from '../engine/rewards';
import type { Save } from '../engine/time';
import { trouble } from '../online';
import type { BetaDoors, There } from '../store';
import { Bubble, Cell } from './Cell';
import { TextLine } from './inputs';
import { Button, T } from './parts';
import { shownFor, Small, useTest } from './Rewards';
import { useTaste } from './taste';
import { C } from './theme';

/** What every phone has right now, and a way to change it. The password is asked for once on each phone that may do that. */
export const useShared = (doors: BetaDoors) => {
  const [there, setThere] = useState<There>(), [pass, setPass] = useState(''), [busy, setBusy] = useState(false), [said, setSaid] = useState(''), look = () => doors.look().then(setThere, e => setSaid(`${trouble(e)} Try again in a while.`));
  useEffect(() => { look(); }, []);
  const run = (act: (pass: string) => Promise<'ok' | 'wrong' | 'short'>, done: () => string) => { setBusy(true); setSaid(''); act(pass.trim()).then(async a => { if (a === 'ok') { setPass(''); setSaid(done()); } else setSaid(a === 'wrong' ? 'Wrong password.' : 'At least 8 characters.'); await look(); }, e => setSaid(`${trouble(e)} Nothing was changed.`)).finally(() => setBusy(false)); };
  return { there, pass, type: (t: string) => { setPass(t); setSaid(''); }, busy, said, hush: () => setSaid(''), run, /** Nothing more has to be typed. */ ready: !!there && (there.known || pass.trim().length >= 8) };
};
export const Password = ({ x }: { x: ReturnType<typeof useShared> }) => (!x.there || x.there.known ? null : <>
  <T size={16} w="heavy">{x.there.chosen ? 'Your password for the rewards' : 'Choose a password for the rewards'}</T><TextLine id="reward-pass" text={x.pass} onText={x.type} hint="At least 8 characters" label="Password" max={72} />{x.there.chosen ? null : <T size={14} color={C.soft}>Only someone with it can change the rewards. Write it down.</T>}
</>);
const days = (r: Reward) => `${r.every ? 'Every' : 'After'} ${r.days} ${r.days === 1 ? 'day' : 'days'}`;
/** On top of the badges in beta: whether all phones have what was chosen here, and older rewards that have no badge. */
export const Shared = ({ save, now, put, doors }: { save: Save; now: number; put: (s: Save) => void; doors: BetaDoors }) => {
  const { accent } = useTaste(), x = useShared(doors), [test, popup] = useTest(), list = save.rewards ?? [], n = x.there ? differ(list, x.there.list) : 0, loose = list.filter(r => !r.badge);
  useEffect(() => { if (n) x.hush(); }, [n]);
  return <Cell style={{ padding: 16, gap: 12 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name="gift" /><View style={{ flex: 1 }}><T size={17} w="heavy">Rewards</T><T size={14} color={C.soft}>Tap a badge to choose its reward.</T></View></View>
    {loose.map(r => <View key={r.id} style={{ gap: 8 }}><View><T size={16} w="heavy">{told(r.text)}</T><T size={14} color={C.soft}>{`${days(r)}, without a badge. ${!r.every && r.log?.length ? 'Opened' : countdown(save, r, now)}.`}</T></View><View style={{ flexDirection: 'row', gap: 8 }}><Small id={'test-' + r.id} text="Test" label={`Test ${r.text}`} onPress={() => test(shownFor(save, r, now))} /><Small id={'remove-' + r.id} text="Remove" label={`Remove ${r.text}`} onPress={() => put(remove(save, r.id))} /></View></View>)}
    {n ? <><T size={16} w="heavy" color={accent}>{n === 1 ? '1 change is only on this phone' : `${n} changes are only on this phone`}</T><Password x={x} /><Button id="reward-share" text={x.busy ? 'One moment' : 'Use on all phones'} disabled={x.busy || !x.ready} onPress={() => x.run(p => doors.share(list, p), () => 'Done. Every phone gets these the next time Quitpile is opened.')} /></>
      : x.said ? null : <T size={15} color={C.soft}>{!x.there ? 'Checking what the other phones have.' : list.length ? 'All phones have the same rewards.' : 'There are no rewards yet.'}</T>}
    {x.there?.off ? <T size={15} color={C.soft}>Rewards are off for every phone. Turn them on in Settings, under Beta test.</T> : null}
    {x.said ? <T size={15} color={accent}>{x.said}</T> : null}
    {popup}
  </Cell>;
};
