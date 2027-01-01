import { memo, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { AGAIN, decimals, left, MORE, next, percent, progress, STEPS, type Source } from '../engine/lungs';
import { Breathe } from './Drifter';
import { mix, type Look } from './looks';
import { Digits, Sheet, T } from './parts';
import { useTaste } from './taste';
import { C } from './theme';

const LOBE = 'M90 84C90 60 78 40 62 44C36 52 13 102 11 148C10 178 30 186 54 175C76 165 90 158 90 134Z', OTHER = 'M110 84C110 60 122 40 138 44C164 52 187 102 189 148C190 178 170 186 146 175C124 165 110 158 110 134Z';
/** Breathing lungs that fill up towards the next step. */
const Picture = ({ look, full, size }: { look: Look; full: number; size: number }) => {
  const back = look.bands[2], y = 182 - 140 * full;
  return (
    <Breathe time={4.6}><Svg width={size} height={size * 0.95} viewBox="0 0 200 190">
      <Defs><ClipPath id="lungs"><Path d={LOBE + OTHER} /></ClipPath></Defs>
      <Path d={LOBE + OTHER} fill={mix(back, look.accentOn2, 0.2)} />
      <G clipPath="url(#lungs)"><Path d={`M0 ${y}q25 -7 50 0t50 0t50 0t50 0V200H0Z`} fill={mix(back, look.accentOn2, 0.62)} /></G>
      <Path d="M100 8V62M100 62C98 80 84 84 74 94M100 62C102 80 116 84 126 94M74 94C64 104 56 112 50 128M74 94C74 108 76 116 70 132M126 94C136 104 144 112 150 128M126 94C126 108 124 116 130 132" stroke={look.accentOn2} strokeWidth={6} strokeLinecap="round" fill="none" />
    </Svg></Breathe>
  );
};
const Said = ({ text, source }: { text: string; source: Source }) => <View style={{ gap: 3 }}>
  <T size={17}>{text}</T>
  <T size={15} color={C.soft}>{source.text} <T size={15} w="heavy" color={C.berry} style={{ textDecorationLine: 'underline' }} onPress={() => { Linking.openURL(source.url).catch(() => {}); }}>Read more</T></T>
</View>;
/** How far the time since she quit has come towards what usually happens to people's lungs. Time, never a measurement of hers; what it builds on opens with a tap. */
export const Lungs = memo(function Lungs({ ms, before, look, width, height }: { /** Time without smoking. */ ms: number; /** She has started again at some time. */ before: boolean; look: Look; width: number; /** Room for it. */ height: number }) {
  const [open, setOpen] = useState(false), [about, setAbout] = useState(0), { font } = useTaste(), i = next(ms), step = STEPS[i], part = progress(step, ms), [whole, rest] = percent(part, decimals(step)).split('.');
  const color = look.on[2], ink = look.ink2, k = Math.max(0.62, Math.min(1.1, height / 640)), low = height < 440, big = (low ? 36 : 62 * k) / font.tall, small = big * 0.4, show = (n: number) => { setAbout(n); setOpen(true); }, s = STEPS[about];
  return (
    <View style={{ paddingHorizontal: 26, flex: 1, justifyContent: 'space-between' }}>
      <Pressable testID="lungs-next" onPress={() => show(i)} accessibilityRole="button" accessibilityLabel={`On your way to: ${step.name}, ${whole} percent of the time, ${left(step, ms)}`} accessibilityHint="Shows the source">
        <View style={low ? { flexDirection: 'row', alignItems: 'center', gap: 14 } : { alignItems: 'center', gap: 6 * k }}>
          <Picture look={look} full={part} size={low ? 104 : Math.min(width * 0.62, height * 0.34)} />
          <View style={{ flexShrink: 1, alignItems: low ? 'flex-start' : 'center' }}>
            <T exact size={Math.max(14, 16 * k)} color={ink}>{part < 1 ? 'On your way to' : 'You made it all the way to'}</T>
            <T exact size={Math.max(19, 27 * k)} w="heavy" color={color}>{step.name}</T>
            <View style={{ flexDirection: 'row', height: big * 1.2 }}>
              <Digits text={whole} size={big} color={color} />
              <View style={{ flexDirection: 'row', marginTop: (big - small) * font.base }}>{rest ? <Digits text={'.' + rest} size={small} color={color} /> : null}<Digits text="%" size={small} color={color} /></View>
            </View>
            <T exact size={Math.max(14, 16 * k)} color={ink}>{left(step, ms)}</T>
          </View>
        </View>
      </Pressable>
      <View style={{ gap: 11 * k }}>
        <T exact size={14} color={ink} center style={{ opacity: 0.8 }}>Time passed towards each step</T>
        {STEPS.map((x, n) => { const p = progress(x, ms); return n === i ? null : (
          <Pressable key={x.name} testID={'lungs-' + n} onPress={() => show(n)} accessibilityRole="button" accessibilityHint="Shows the source" style={{ gap: 5 * k }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T exact size={17 * Math.min(1, k + 0.14)} w="heavy" color={ink}>{x.name}</T><T exact size={17 * Math.min(1, k + 0.14)} w="heavy" color={color}>{percent(p, p < 0.1 ? 1 : 0)}%</T></View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: mix(look.bands[2], look.accentOn2, 0.2), overflow: 'hidden' }}><View style={{ height: 8, borderRadius: 4, width: `${p * 100}%`, minWidth: p ? 8 : 0, backgroundColor: look.accentOn2 }} /></View>
          </Pressable>
        ); })}
      </View>
      <Sheet open={open} onClose={() => setOpen(false)} title={s.name}>
        <Said text={s.text} source={s.source} />
        <T size={17}>100% is {s.full}. The percentage is time passed since you quit, for people in general. It doesn't measure your lungs and can't replace a doctor.</T>
        {before ? <Said {...AGAIN} /> : null}
        {MORE.map(m => <Said key={m.text} {...m} />)}
      </Sheet>
    </View>
  );
});
