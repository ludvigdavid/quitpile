import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { byDays, type Badge, type Hard } from '../engine/badges';
import { add, badgeOf, due, LONGEST, nextAt, receive, remove, withBadge, type Reward } from '../engine/rewards';
import { itemsOf, textOf, told, UNITS, type Item } from '../engine/items';
import type { Save } from '../engine/time';
import { words } from '../engine/words';
import { Bubble } from './Cell';
import { Chips, TextLine } from './inputs';
import { Icon } from './icons';
import { Button, Link, Press, T } from './parts';
import { Surprise } from './Surprise';
import { useTaste } from './taste';
import { C } from './theme';

type Shown = { text: string; line: string; badge?: Badge; hard: Hard };
/** What the pop-up shows for a reward. */
export const shownFor = (save: Save, r: Reward, now: number): Shown => { const badge = badgeOf(save, r, now), at = nextAt(save, r); return { text: r.text, badge, hard: Math.max(2, badge?.hard ?? byDays(at)) as Hard, line: badge ? `For your badge: ${badge.name}` : `For ${at} ${at === 1 ? 'day' : 'days'} ${words(save).free.toLowerCase()}` }; };
/** Shows the pop-up with its sound without anything being opened. */
export const useTest = () => { const [x, setX] = useState<Shown>(), [open, setOpen] = useState(false); return [(s: Shown) => { setX(s); setOpen(true); }, x ? <Surprise {...x} share tap open={open} onClose={() => setOpen(false)} /> : null] as const; };
/** Comes up by itself when it is time, one reward at a time. It counts as opened when she closes it. */
export const Gift = ({ save, now, put, onBadge }: { save: Save; now: number; put: (s: Save) => void; /** The badge was shown with it. */ onBadge: (id: string) => void }) => {
  const next = due(save, now)[0], [r, setR] = useState<{ id: string; badge?: string; x: Shown }>(), [open, setOpen] = useState(false);
  useEffect(() => { if (!next) return; const id = setTimeout(() => { setR({ id: next.id, badge: next.badge, x: shownFor(save, next, now) }); setOpen(true); }, 900); return () => clearTimeout(id); }, [next?.id, next && nextAt(save, next)]); // after the confetti from the button
  const close = () => { setOpen(false); if (r) { put(receive(save, r.id, now)); if (r.badge) onBadge(r.badge); } };
  return r ? <Surprise {...r.x} share={!!save.beta} tap={!!save.beta} open={open} onClose={close} /> : null;
};
export const Small = ({ id, text, label = text, onPress }: { id: string; text: string; label?: string; onPress: () => void }) => <Press id={id} label={label} onPress={onPress} style={{ height: 40, borderRadius: 20, paddingHorizontal: 15, justifyContent: 'center', backgroundColor: C.field }}><T size={14} color={C.quiet}>{text}</T></Press>;
const IDEAS = ['Massage', 'Dinner out', 'Cinema', 'Flowers', 'Breakfast in bed'];
const NONE: Item = { what: '', long: '', unit: 'min' }, MOST = 6;
/** One thing or several, each with a time if wished. */
const Items = ({ all, onChange }: { all: Item[]; onChange: (all: Item[]) => void }) => {
  const set = (i: number, x: Partial<Item>) => onChange(all.map((o, k) => (k === i ? { ...o, ...x } : o))), drop = (i: number) => { const rest = all.filter((_, k) => k !== i); onChange(rest.length ? rest : [NONE]); };
  const pick = (what: string) => { const at = all.findIndex(i => i.what === what), free = all.findIndex(i => !i.what.trim()); if (at >= 0) drop(at); else if (free >= 0) set(free, { what }); else if (all.length < MOST) onChange([...all, { ...NONE, what }]); };
  return <>
    {all.map((x, i) => <View key={i} style={{ gap: 8 }}>
      <TextLine id={i ? `reward-text-${i + 1}` : 'reward-text'} text={x.what} onText={what => set(i, { what })} hint="Write your own" label={`Reward ${i + 1}`} max={80} />
      {x.what.trim() ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextLine id={`reward-time-${i + 1}`} text={x.long} onText={t => set(i, { long: t.replace(',', '.').replace(/[^\d.]/g, '').replace(/^\./, '').replace(/(\..*)\./, '$1') })} hint="Time" label={`Time for reward ${i + 1}, if wished`} max={4} digits="decimal" style={{ width: 78, height: 42, textAlign: 'center', paddingHorizontal: 6 }} />
        {x.long ? <Chips items={UNITS} value={x.unit} onPick={unit => set(i, { unit })} /> : <T size={14} color={C.soft}>if you like</T>}
        <View style={{ flex: 1 }} />{all.length > 1 ? <Press id={`reward-drop-${i + 1}`} label={`Take away ${x.what}`} onPress={() => drop(i)} style={{ height: 42, width: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: C.field }}><Icon name="close" size={18} width={2.2} color={C.quiet} /></Press> : null}
      </View> : null}
    </View>)}
    {all.length < MOST && all.every(i => i.what.trim()) ? <Link id="reward-more" text="Add another" onPress={() => onChange([...all, NONE])} /> : null}
    <Chips items={IDEAS} value={all.map(i => i.what)} onPick={pick} />
  </>;
};
/** Under an opened badge. In beta a reward is chosen here; she sees only that there is one, until it opens. */
export const BadgeReward = ({ save, b, now, put, onDone }: { save: Save; b: Badge; now: number; put: (s: Save) => void; onDone: () => void }) => {
  const { accent } = useTaste(), mine = (save.rewards ?? []).filter(r => r.badge === b.id), r = mine.find(x => !x.log?.length), had = mine.find(x => x.log?.length), [edit, setEdit] = useState(false), [all, setAll] = useState(() => itemsOf(r?.text ?? '')), text = textOf(all), [test, popup] = useTest(), next = withBadge(b.id, text);
  const note = (t: string) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name="gift" size={38} /><T size={16} w="heavy" color={accent} style={{ flex: 1 }}>{t}</T></View>, try_ = (x: Reward) => test(shownFor(save, x, now));
  if (!save.beta) return save.paused ? null : r ? note('A surprise opens with this badge') : had ? note(`Your reward: ${told(had.text)}`) : null;
  return <>
    <View style={{ height: 1, backgroundColor: C.line }} />
    {r && !edit ? <>
      {note(told(r.text))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Small id="reward-test" text="Test" onPress={() => try_(r)} /><Small id="reward-change" text="Change" onPress={() => { setAll(itemsOf(r.text)); setEdit(true); }} /><Small id="reward-remove" text="Remove" onPress={() => { put(remove(save, r.id)); setAll(itemsOf('')); }} /></View>
    </> : <>
      <T size={17} w="heavy">{had ? `Opened: ${told(had.text)}. Give another?` : 'Reward for this badge'}</T>
      <Items all={all} onChange={setAll} />
      {b.on ? <T size={14} color={C.soft} center>This badge is unlocked already, so the reward opens right away.</T> : null}
      <Button id="reward-save" text="Save reward" disabled={!next || text.length > LONGEST} onPress={() => { if (next) { put(add(save, next, now)); onDone(); } }} />
      <View style={{ alignItems: 'center' }}><Small id="reward-test" text="Test the pop-up" onPress={() => try_(next ?? withBadge(b.id, 'Massage')!)} /></View>
    </>}
    {popup}
  </>;
};
