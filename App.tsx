import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Backdrop } from './src/back/Backdrop';
import { setDay, start, type Status } from './src/engine/savings';
import { useAssets } from './src/native/assets';
import { feel } from './src/native/feel';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { Home } from './src/screens/Home';
import { Savings } from './src/screens/Savings';
import { Settings } from './src/screens/Settings';
import { Welcome } from './src/screens/Welcome';
import { Wizard } from './src/screens/Wizard';
import { useSave, useToday } from './src/store';
import { useMenu } from './src/ui/inset';
import { type IconName } from './src/ui/parts';
import { Loading } from './src/ui/Loading';
import { Menu } from './src/ui/Menu';
import { noMarking } from './src/ui/touch';
import { C } from './src/ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
feel.init();
noMarking();

export default function App() {
  return <SafeAreaProvider><StatusBar style="dark" /><Main /></SafeAreaProvider>;
}
function Main() {
  const [fonts, fontError] = useFonts({ Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  const today = useToday(), { save, set, update } = useSave(today);
  const [tab, setTab] = useState<IconName>('home'), [box, setBox] = useState({ w: 0, h: 0 });
  const assets = useAssets(), [shown, setShown] = useState(false), [met, setMet] = useState(false); // met: past the welcome page
  const ready = assets && (fonts || !!fontError) && save !== undefined && box.w > 0;
  const day = useCallback((d: string, st: Status | null) => update(s => setDay(s, d, st)), [update]);
  const openCalendar = useCallback(() => setTab('calendar'), []);
  const h = box.h - useMenu().tall;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' }} onLayout={e => { const { width: w, height } = e.nativeEvent.layout; setBox(b => (b.w === w && b.h >= height ? b : { w, h: height })); }}>
        {!ready ? null : !save ? <><Backdrop width={box.w} height={box.h} />{!met ? <Welcome width={box.w} height={box.h} shown={shown} onNext={() => { feel.tap({ sound: true, haptics: true }); setMet(true); }} /> : <Wizard today={today} width={box.w} height={box.h} onDone={a => { set(start(a, today)); setTab('home'); }} />}</> : <>
          <Backdrop width={box.w} height={box.h} />
          {/* Home stays mounted, so new coins drop in when you come back to it. */}
          <View style={{ position: 'absolute', width: box.w, height: h, opacity: tab === 'home' ? 1 : 0 }} pointerEvents={tab === 'home' ? 'auto' : 'none'} accessibilityElementsHidden={tab !== 'home'} importantForAccessibility={tab === 'home' ? 'auto' : 'no-hide-descendants'}>
            <Home save={save} today={today} active={tab === 'home'} width={box.w} height={h} setDay={day} openCalendar={openCalendar} />
          </View>
          <View style={{ height: box.h }} pointerEvents={tab === 'home' ? 'none' : 'auto'}>
            {tab === 'calendar' && <CalendarScreen save={save} today={today} setDay={day} />}
            {tab === 'savings' && <Savings save={save} today={today} setGoal={goal => update(s => ({ ...s, goal }))} />}
            {tab === 'settings' && <Settings save={save} today={today} update={update} reset={() => { setMet(false); set(null); }} />}
          </View>
          <Menu tab={tab} width={box.w} onTab={t => { feel.tap(save); setTab(t); }} />
        </>}
      </View>
      <Loading ready={ready} onGone={() => setShown(true)} />
    </View>
  );
}
