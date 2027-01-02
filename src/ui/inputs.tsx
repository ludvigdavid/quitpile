import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { Press, T } from './parts';
import { useTaste } from './taste';
import { C } from './theme';

/** Minus and plus around a number that can also be typed. */
export const Stepper = ({ value, onChange, min = 1, max = 99, id }: { value: number; onChange: (n: number) => void; min?: number; max?: number; id?: string }) => {
  const { font } = useTaste(), [text, setText] = useState<string | null>(null);
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const { accent, tint, dark } = useTaste();
  const key = (sign: string, d: number) => (
    <Press onPress={() => { setText(null); onChange(clamp(value + d)); }} label={sign === '+' ? 'More' : 'Fewer'} id={id && id + sign} style={[s.round, { backgroundColor: tint }]}><T size={30}  color={accent} center style={{ lineHeight: 36 }}>{sign}</T></Press>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      {key('−', -1)}
      <TextInput testID={id} value={text ?? String(value)} inputMode="numeric" selectTextOnFocus maxLength={3} style={[s.big, { width: 110, fontFamily: font.heavy, color: C.ink, backgroundColor: C.field }]} keyboardAppearance={dark ? 'dark' : 'light'} accessibilityLabel="Number"
          onChangeText={t => { const d = t.replace(/\D/g, ''); setText(d); if (d && Number(d) >= min) onChange(clamp(Number(d))); }} onBlur={() => setText(null)} />
      {key('+', 1)}
    </View>
  );
};
/** One line of words. */
export const TextLine = ({ text, onText, hint, label, id, max, digits }: { digits?: boolean; text: string; onText: (t: string) => void; hint: string; label: string; id?: string; max?: number }) => {
  const { font, dark } = useTaste();
  return <TextInput testID={id} value={text} onChangeText={onText} maxLength={max} inputMode={digits ? 'numeric' : 'text'} autoComplete="off" placeholder={hint} placeholderTextColor={C.soft} keyboardAppearance={dark ? 'dark' : 'light'} accessibilityLabel={label} style={[{ height: 52, borderRadius: 16, paddingHorizontal: 16, fontSize: 17 * font.scale, fontFamily: font.bold, color: C.ink, backgroundColor: C.field, width: '100%' }, noOutline]} />;
};
export const AmountInput = ({ text, onText, currency, id, auto }: { text: string; onText: (t: string) => void; currency: string; id?: string; auto?: boolean }) => {
  const { font, dark } = useTaste();
  return (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
    <TextInput testID={id} value={text} onChangeText={onText} inputMode="decimal" autoFocus={auto} selectTextOnFocus maxLength={9} placeholder="0" placeholderTextColor={C.faint} style={[s.big, { width: 190, fontFamily: font.heavy, color: C.ink, backgroundColor: C.field }]} keyboardAppearance={dark ? 'dark' : 'light'} accessibilityLabel={`Amount in ${currency}`} />
    <T size={24} w="heavy" color={C.soft}>{currency}</T>
  </View>
  );
};
export const Chips = <V extends string>({ items, value, onPick }: { items: readonly V[]; value: V; onPick: (v: V) => void }) => {
  const { fill } = useTaste();
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
    {items.map(x => <Press key={x} onPress={() => onPick(x)} selected={x === value} style={[s.chip, { backgroundColor: x === value ? fill : C.field }]}><T size={16}  color={x === value ? '#fff' : C.ink}>{x}</T></Press>)}
  </View>;
};

/** Browsers draw a black frame around a field that is being typed in. */
const noOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {};
const s = StyleSheet.create({
  round: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  big: { fontSize: 34, textAlign: 'center', padding: 4, borderRadius: 16, ...noOutline },
  chip: { minWidth: 48, height: 42, borderRadius: 21, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
});
