import { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { Save } from '../engine/time';
import type { BetaDoors } from '../store';
import { Cell, Fold } from './Cell';
import { Head } from './Head';
import { Chips, Switch, TextLine } from './inputs';
import { Button, T } from './parts';
import { callOf, Password, useShared } from './Shared';
import { useTaste } from './taste';
import { C } from './theme';

const PIN = '1234'; // keeps her from walking into it, no more
type Props = { save: Save; put: (s: Save) => void; doors: BetaDoors; onBadges: () => void };
/** All rewards on or off, on every phone at once. */
const Power = ({ save, put, doors, onBadges }: Props) => {
  const { accent } = useTaste(), x = useShared(doors), on = !(x.there?.off ?? save.paused), turn = () => { x.run(p => doors.power(!on, p), () => { put({ ...save, paused: on ? true : undefined }); return ''; }); }, call = callOf(save), names = save.names ?? { me: '', her: '' }, name = (k: 'me' | 'her', hint: string) => <View style={{ flex: 1 }}><TextLine id={'name-' + k} text={names[k]} onText={t => put({ ...save, names: { ...names, [k]: t } })} hint={hint} label={hint} max={20} /></View>;
  return <>
    <View style={{ height: 1, backgroundColor: C.line }} />
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><T size={17} w="heavy">Rewards</T><T size={14} color={C.soft}>{on ? 'On for every phone.' : 'Off for every phone. They are hidden, not deleted.'}</T></View><Switch id="rewards-on" label="Rewards on every phone" on={on} disabled={x.busy || !x.ready} onPress={turn} /></View>
    <Password x={x} />
    {x.said ? <T size={15} color={accent} center>{x.said}</T> : null}
    {x.there ? <><T size={17} w="heavy">This phone shows</T><Chips items={[call.me, call.her]} value={x.there.whose === 'mine' ? call.me : call.her} onPick={v => { doors.show(v === call.me ? 'mine' : 'hers').then(x.look); }} /><T size={14} color={C.soft} center>Whose rewards count down here when beta is off.</T></> : null}
    <T size={17} w="heavy">Names</T><View style={{ flexDirection: 'row', gap: 8 }}>{name('me', 'Your name')}{name('her', 'Her name')}</View>
    <Button id="reward-badges" text="Choose rewards on the badges" onPress={onBadges} />
  </>;
};
/** In Settings. What is new and not ready for her shows only when it is on, and works on a copy. The PIN is asked for once on each phone; from then on it is a switch. */
export const Beta = (p: Props) => {
  const { save, doors } = p, { accent } = useTaste(), [known, setKnown] = useState<boolean>(), [text, setText] = useState(''), [said, setSaid] = useState(''), no = () => setSaid('That did not work. Try again.');
  useEffect(() => { doors.known().then(setKnown, () => setKnown(false)); }, []);
  const type = (t: string) => { const pin = t.replace(/\D/g, ''); setSaid(''); setText(pin); if (pin === PIN) doors.unlock().then(() => doors.enter(save)).then(() => setKnown(true), no); else if (pin.length > 3) { setSaid('Wrong PIN'); setText(''); } };
  if (!save.beta && !known) return <Fold id="set-beta" head={<Head icon="sparkle" name="Beta test" value="Off" />}>
    <T size={16} color={C.soft}>For trying out new things before they are ready.</T>
    <TextLine id="beta-pin" text={text} onText={type} hint="PIN" label="PIN" max={4} digits />
    {said ? <T size={15} color={accent} center>{said}</T> : null}
  </Fold>;
  return <Cell style={{ padding: 16, gap: 14 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><Head icon="sparkle" name="Beta test" /></View><Switch id="beta-on" label="Beta test" on={!!save.beta} onPress={() => { setSaid(''); (save.beta ? doors.leave(save) : doors.enter(save)).catch(no); }} /></View>
    {save.beta ? <><T size={15} color={C.soft}>Your real days, badges and money stay as they are while this is on.</T><Power {...p} /></> : null}
    {said ? <T size={15} color={accent} center>{said}</T> : null}
  </Cell>;
};
