import { memo, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { AGAIN, HEALS, reached, STEPS, type Source } from '../engine/lungs';
import { Breathe } from './Drifter';
import { mix, type Look } from './looks';
import { T } from './parts';

const LOBE = 'M90 84C90 60 78 40 62 44C36 52 13 102 11 148C10 178 30 186 54 175C76 165 90 158 90 134Z';
// Haze inside the lungs. Some of it is gone for each step that has begun.
const HAZE = [[62, 78, 9], [38, 120, 12], [66, 128, 10], [30, 156, 9], [58, 158, 11], [74, 100, 8], [48, 98, 8]];
const Picture = ({ look, clear, size }: { look: Look; clear: number; size: number }) => {
  const back = look.bands[2], body = mix(back, look.accentOn2, 0.34 + clear * 0.055), line = look.accentOn2;
  return (
    <Breathe time={4.6}><Svg width={size} height={size * 0.95} viewBox="0 0 200 190">
      {[false, true].map(flip => <Path key={String(flip)} d={LOBE} fill={body} transform={flip ? 'translate(200 0) scale(-1 1)' : undefined} />)}
      {HAZE.slice(clear).flatMap(([x, y, r], i) => [x, 200 - x].map(cx => <Circle key={`${i}${cx}`} cx={cx} cy={y} r={r} fill={mix(back, look.on[1], 0.5)} opacity={0.42} />))}
      <Path d="M100 8V62M100 62C98 80 84 84 74 94M100 62C102 80 116 84 126 94M74 94C64 104 56 112 50 128M74 94C74 108 76 116 70 132M126 94C136 104 144 112 150 128M126 94C126 108 124 116 130 132" stroke={line} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.85} />
    </Svg></Breathe>
  );
};
/** A statement. A tap shows where it comes from. */
const Line = ({ id, when, text, source, color, size, dim }: { id: string; when?: string; text: string; source: Source; color: string; size: number; dim?: boolean }) => {
  const [open, setOpen] = useState(false);
  return (
    <Pressable testID={id} onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityHint="Shows the source" style={{ gap: 2 }}>
      {when ? <T size={15} color={color} style={{ opacity: 0.8 }}>{when}</T> : null}
      <T size={size} w={dim ? 'bold' : 'heavy'} color={color}>{text}</T>
      {open ? <T size={15} color={color} style={{ marginTop: 6 }}>{source.text} <T size={15} w="heavy" color={color} style={{ textDecorationLine: 'underline' }} onPress={() => { Linking.openURL(source.url).catch(() => {}); }}>Read more</T></T> : null}
    </Pressable>
  );
};
/** What usually has happened in the lungs by now and what comes next. Knowledge about people in general, never a measurement of hers. */
export const Lungs = memo(function Lungs({ ms, before, look, width }: { /** Time without smoking, in whole minutes. */ ms: number; /** She has started again at some time. */ before: boolean; look: Look; width: number }) {
  const n = reached(ms), now = n - 1, color = look.on[2], ink = look.ink2;
  return (
    <View style={{ paddingHorizontal: 26, gap: 26 }}>
      <View style={{ alignItems: 'center' }}><Picture look={look} clear={Math.max(0, n)} size={Math.min(250, width * 0.62)} /></View>
      <View style={{ gap: 20 }}>
        <T size={46} w="heavy" color={color} fixed>Your lungs</T>
        {now >= 0 ? <Line key={now} id="lungs-now" when={STEPS[now].when} text={STEPS[now].text} source={STEPS[now].source} color={ink} size={27} /> : null}
      </View>
      {STEPS[n] ? <View style={{ gap: 14 }}>
        <T size={21} w="heavy" color={color}>Then</T>
        {STEPS.slice(n).map(s => <Line key={s.when} id={'lungs-' + s.day} when={s.when} text={s.text} source={s.source} color={ink} size={18} dim />)}
      </View> : null}
      {now > 0 ? <View style={{ gap: 14 }}>
        <T size={21} w="heavy" color={color}>Already behind you</T>
        {STEPS.slice(0, now).reverse().map(s => <Line key={s.when} id={'lungs-' + s.day} when={s.when} text={s.text} source={s.source} color={ink} size={18} dim />)}
      </View> : null}
      <View style={{ gap: 12 }}>
        {before ? <Line id="lungs-again" {...AGAIN} color={ink} size={18} dim /> : null}
        <Line id="lungs-heals" {...HEALS} color={ink} size={18} dim />
        <T size={15} color={ink} style={{ opacity: 0.8 }}>This is what research says about people in general, not a measurement of you, and it can't replace a doctor. See one if you have been coughing for three weeks or more. Tap a line to see its source.</T>
      </View>
    </View>
  );
});
