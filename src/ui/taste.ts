import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue/400Regular';
import { Caveat_700Bold } from '@expo-google-fonts/caveat/700Bold';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display/400Regular';
import { Fraunces_500Medium } from '@expo-google-fonts/fraunces/500Medium';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { Oswald_400Regular } from '@expo-google-fonts/oswald/400Regular';
import { Oswald_600SemiBold } from '@expo-google-fonts/oswald/600SemiBold';
import { Outfit_200ExtraLight } from '@expo-google-fonts/outfit/200ExtraLight';
import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { Outfit_800ExtraBold } from '@expo-google-fonts/outfit/800ExtraBold';
import { loadAsync } from 'expo-font';
import { createContext, useContext } from 'react';
import { accentOf, C, mix, paint } from './theme';

const FILES: Record<string, number> = { BebasNeue_400Regular, Caveat_700Bold, DMSerifDisplay_400Regular, Fraunces_500Medium, Fraunces_700Bold, Nunito_700Bold, Nunito_900Black, Oswald_400Regular, Oswald_600SemiBold, Outfit_200ExtraLight, Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_800ExtraBold };
export type Font = {
  name: string; /** Running text, strong text, and the largest numbers and headlines. */ bold: string; heavy: string; huge: string;
  /** Measures of huge in parts of its size, in a line 1.2 high (from the font file): where the letters stand, how tall the digits are, the widest digit, the widest word per letter. */
  base: number; tall: number; wide: number; letter: number; /** Small letters need this much more size to read as well as the others. */ scale: number;
};
export const FONTS: Font[] = [
  { name: 'Clean', bold: 'Outfit_500Medium', heavy: 'Outfit_800ExtraBold', huge: 'Outfit_800ExtraBold', base: 0.97, tall: 0.721, wide: 0.68, letter: 0.62, scale: 1 },
  { name: 'Round', bold: 'Nunito_700Bold', heavy: 'Nunito_900Black', huge: 'Nunito_900Black', base: 0.929, tall: 0.705, wide: 0.61, letter: 0.64, scale: 1 },
  { name: 'Tall', bold: 'Oswald_400Regular', heavy: 'Oswald_600SemiBold', huge: 'BebasNeue_400Regular', base: 0.9, tall: 0.71, wide: 0.41, letter: 0.435, scale: 1 },
  { name: 'Serif', bold: 'Fraunces_500Medium', heavy: 'Fraunces_700Bold', huge: 'DMSerifDisplay_400Regular', base: 0.951, tall: 0.655, wide: 0.545, letter: 0.6, scale: 1 },
  { name: 'Thin', bold: 'Outfit_400Regular', heavy: 'Outfit_600SemiBold', huge: 'Outfit_200ExtraLight', base: 0.97, tall: 0.695, wide: 0.665, letter: 0.58, scale: 1 },
  { name: 'Handwritten', bold: 'Caveat_700Bold', heavy: 'Caveat_700Bold', huge: 'Caveat_700Bold', base: 0.93, tall: 0.6, wide: 0.5, letter: 0.46, scale: 1.24 },
];
export const fontOf = (name?: string) => FONTS.find(f => f.name === name) ?? FONTS[0];
export const loadFont = (f: Font) => loadAsync(Object.fromEntries([f.bold, f.heavy, f.huge].map(n => [n, FILES[n]])));
/** Her choice of font and colour, for everything that is drawn. accent is for letters and lines, fill for what has white on it, tint a trace of the accent on a cell. */
export type Look = { font: Font; accent: string; fill: string; tint: string; dark: boolean };
export const lookFor = (font?: string, name?: string, dark = false): Look => { const a = accentOf(name), accent = dark ? a.night : a.color; paint(dark); return { font: fontOf(font), accent, fill: a.color, tint: mix(C.card, accent, dark ? 0.14 : 0.11), dark }; };
export const Taste = createContext<Look>(lookFor());
export const useTaste = () => useContext(Taste);
