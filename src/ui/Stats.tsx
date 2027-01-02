import { memo, useState } from 'react';
import { Linking, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AGAIN, FEW, left, LUNGS, percent, progress, stepsFor, type Source } from '../engine/health';
import { words } from '../engine/words';
import { stats } from '../engine/stats';
import type { Save } from '../engine/time';
import { Bar, Bubble, Cell, Fold, Line, Rise, Title } from './Cell';
import { Icon, type IconName } from './icons';
import { Chips } from './inputs';
import { Link, T } from './parts';
import { useTaste } from './taste';
import { C } from './theme';

export const Head = ({ icon, name, value, part, note }: { icon: IconName; name: string; value?: string; part: number; note: string }) => {
  const { accent } = useTaste(), done = part >= 1;
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
      <Bubble name={icon} full={done} />
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}><T size={16} w="heavy" style={{ flexShrink: 1 }}>{name}</T><T size={value ? 18 : 16} w="heavy" color={accent} style={{ flexShrink: 0 }}>{value ?? percent(part)}</T></View>
        {done ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Icon name="check" size={15} width={3} color={accent} /><T size={14} color={accent}>Accomplished</T></View> : <>
          <Bar part={part} /><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T size={14} color={C.soft}>{note}</T>{value ? <T size={14} color={C.soft}>{percent(part)}</T> : <T size={14} color={C.soft}>In progress</T>}</View></>}
      </View>
    </View>
  );
};
const Said = ({ text, source }: { text: string; source: Source }) => <View style={{ gap: 3 }}>
  <T size={16}>{text}</T><T size={14} color={C.soft}>{source.text} <T size={14} w="heavy" color={useTaste().accent} style={{ textDecorationLine: 'underline' }} onPress={() => { Linking.openURL(source.url).catch(() => {}); }}>Read more</T></T>
</View>;
const Ring = ({ part, size }: { part: number; size: number }) => {
  const { accent, tint } = useTaste(), r = size / 2 - 6, round = 2 * Math.PI * r;
  return <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}><Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}><Circle cx={size / 2} cy={size / 2} r={r} stroke={tint} strokeWidth={10} fill="none" /><Circle cx={size / 2} cy={size / 2} r={r} stroke={accent} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={[round * Math.max(0.001, part), round]} /></Svg><T size={22} w="heavy" color={accent}>{percent(part)}</T></View>;
};
const FILTERS = ['All', 'In progress', 'Accomplished'] as const;
/** As much as can be counted. Each cell opens for more. */
export const Stats = memo(function Stats({ save, now, onHabits }: { save: Save; /** In whole minutes. */ now: number; onHabits: () => void }) {
  const [show, setShow] = useState<(typeof FILTERS)[number]>('All'), ms = now - save.since, mine = stats(save, now), vape = save.quit === 'vape', steps = stepsFor(save).map(s => ({ s, p: progress(s, ms) })), done = steps.filter(x => x.p >= 1).length, want = (p: number) => show === 'All' || (show === 'Accomplished') === p >= 1;
  const body = [...steps.filter(x => x.p < 1), ...steps.filter(x => x.p >= 1).reverse()].filter(x => want(x.p)), some = mine.filter(x => want(x.part)); let i = 0;
  const section = (text: string, note?: string) => <Rise key={text} i={i++} style={{ marginTop: 10, gap: 6 }}><T size={19} w="heavy">{text}</T>{note ? <T size={14} color={C.soft}>{note}</T> : null}</Rise>;
  return <>
    <Title>Statistics</Title>
    <Rise i={i++}><Cell style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 }}><Ring part={done / steps.length} size={88} /><View style={{ flex: 1, gap: 2 }}><T size={18} w="heavy">{done} of {steps.length} accomplished</T><T size={15} color={C.soft}>Steps your body usually takes after quitting</T></View></Cell></Rise>
    <Rise i={i++}><Chips items={FILTERS} value={show} onPick={setShow} /></Rise>
    {some.length ? section('Your numbers') : null}
    {some.map(x => <Rise key={x.id} i={i++}><Fold id={'stat-' + x.id} cheer={x.part >= 1} head={<Head icon={x.icon} name={x.name} value={x.value} part={x.part} note={x.goal} />}>{x.lines.map(([a, b]) => <Line key={a} name={a} value={b} />)}{x.note ? <T size={14} color={C.soft}>{x.note}</T> : null}</Fold></Rise>)}
    {save.habits.length || show === 'Accomplished' ? null : <Rise i={i++}><Cell style={{ padding: 16 }}><T size={16}>{words(save).add} to see what you save.</T><Link id="habits" text="Add" onPress={onHabits} /></Cell></Rise>}
    {body.length ? section('Your body', `Time passed towards what usually happens. Not a measurement of you.${vape ? ' ' + FEW : ''}`) : null}
    {body.map(({ s, p }) => <Rise key={s.id} i={i++}><Fold id={'step-' + s.id} cheer={p >= 1} head={<Head icon={s.icon} name={s.name} part={p} note={left(s, ms)} />}>
      <Said text={s.text} source={s.source} /><T size={14} color={C.soft}>100% is {s.full}. This is about people in general and can't replace a doctor.</T>
      {!vape && s.icon === 'lungs' || s.id === 'cough' ? <>{save.past.length ? <Said {...AGAIN} /> : null}{LUNGS.map(l => <Said key={l.text} {...l} />)}</> : null}
    </Fold></Rise>)}
  </>;
});
