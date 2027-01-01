import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Backdrop } from './src/back/Backdrop';
import { setDay, start, type Status } from './src/engine/savings';
import { feel } from './src/native/feel';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { Home } from './src/screens/Home';
import { Savings } from './src/screens/Savings';
import { Settings } from './src/screens/Settings';
import { Wizard } from './src/screens/Wizard';
import { useSave, useToday } from './src/store';
import { useInset } from './src/ui/inset';
import { Icon, T, type IconName } from './src/ui/parts';
import { C } from './src/ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
feel.init();
const TABS: [IconName, string][] = [['home', 'Home'], ['calendar', 'Calendar'], ['savings', 'Savings'], ['settings', 'Settings']];

export default function App() {
  return <SafeAreaProvider><StatusBar style="dark" /><Main /></SafeAreaProvider>;
}
function Main() {
  const [fonts, fontError] = useFonts({ Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  const today = useToday(), { save, set, update } = useSave(today), inset = useInset();
  const [tab, setTab] = useState<IconName>('home'), [box, setBox] = useState({ w: 0, h: 0 });
  const ready = (fonts || !!fontError) && save !== undefined && box.w > 0;
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  const day = useCallback((d: string, st: Status | null) => update(s => setDay(s, d, st)), [update]);
  const openCalendar = useCallback(() => setTab('calendar'), []);
  const bar = 58 + Math.max(10, inset.bottom), h = box.h - bar;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' }} onLayout={e => { const { width: w, height } = e.nativeEvent.layout; setBox(b => (b.w === w && b.h >= height ? b : { w, h: height })); }}>
        {!ready ? null : !save ? <><Backdrop width={box.w} height={box.h} /><Wizard today={today} width={box.w} height={box.h} onDone={a => { set(start(a, today)); setTab('home'); }} /></> : <>
          <Backdrop width={box.w} height={h} />
          {/* Home stays mounted, so new coins drop in when you come back to it. */}
          <View style={{ position: 'absolute', width: box.w, height: h, opacity: tab === 'home' ? 1 : 0 }} pointerEvents={tab === 'home' ? 'auto' : 'none'} accessibilityElementsHidden={tab !== 'home'} importantForAccessibility={tab === 'home' ? 'auto' : 'no-hide-descendants'}>
            <Home save={save} today={today} active={tab === 'home'} width={box.w} height={h} setDay={day} setBeta={beta => update(s => ({ ...s, beta }))} openCalendar={openCalendar} />
          </View>
          <View style={{ height: h }} pointerEvents={tab === 'home' ? 'none' : 'auto'}>
            {tab === 'calendar' && <CalendarScreen save={save} today={today} setDay={day} />}
            {tab === 'savings' && <Savings save={save} today={today} setGoal={goal => update(s => ({ ...s, goal }))} />}
            {tab === 'settings' && <Settings save={save} today={today} update={update} reset={() => set(null)} />}
          </View>
          <View style={{ height: bar, flexDirection: 'row', backgroundColor: C.card, paddingTop: 6 }} accessibilityRole="tablist">
            {TABS.map(([id, text]) => (
              <Pressable key={id} testID={'tab-' + id} onPress={() => { feel.tap(save); setTab(id); }} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} style={{ flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <Icon name={id} color={tab === id ? C.berry : C.soft} width={tab === id ? 2.3 : 1.9} /><T size={12} w="bold" color={tab === id ? C.berry : C.soft}>{text}</T>
              </Pressable>
            ))}
          </View>
        </>}
      </View>
    </View>
  );
}
