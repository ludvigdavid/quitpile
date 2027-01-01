import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { firstDay, key, mark, parts } from './engine/time';
import { useNow, useSave } from './store';
import { Bands } from './ui/Bands';
import { Calendar } from './ui/Calendar';
import { colourEdge } from './ui/edge';
import { useInset } from './ui/inset';
import { Loading } from './ui/Loading';
import { lookOf, LOOKS } from './ui/looks';
import { Lungs } from './ui/Lungs';
import { Menu, type MenuPage } from './ui/Menu';
import { T } from './ui/parts';
import { Section } from './ui/Section';
import { Stats } from './ui/Stats';
import { Appear, Time, topsFor } from './ui/Time';
import { Today } from './ui/Today';
import { noMarking } from './ui/touch';
import { Welcome } from './ui/Welcome';

noMarking();
export default function App() {
  return <SafeAreaProvider><StatusBar style="light" /><Main /></SafeAreaProvider>;
}
function Main() {
  const [fonts, fontError] = useFonts({ Nunito_700Bold, Nunito_900Black }), [save, put] = useSave(), now = useNow(), inset = useInset();
  const [box, setBox] = useState({ w: 0, h: 0 }), [shown, setShown] = useState(false), [menu, setMenu] = useState<MenuPage | null>(null), [part, setPart] = useState(0);
  const starts = useRef([0, 9e9, 9e9, 9e9]).current, look = lookOf(save?.look ?? ''), ready = (fonts || !!fontError) && save !== undefined && box.w > 0;
  const latest = useRef(save); latest.current = save;
  const tall = box.h - 34 - Math.round(inset.bottom * 0.6), end = tall - 104, // the next part's wave peeks in below, so there is more to see
    colours = [look.bands[0], look.bands[2], look.bands[1], look.bands[0]], list = save ? parts(save.since, now) : [], today = key(new Date(now)), minute = Math.floor(now / 6e4) * 6e4;
  const onDay = useCallback((d: string) => { const s = latest.current; if (s) put(mark(s, d)); }, [put]), habits = useCallback(() => setMenu('habits'), []);
  useEffect(() => { if (save !== undefined) colourEdge(colours[part], [look.bands[0], look.bands[1], look.bands[2], look.page, look.on[0]]); }, [part, look, save === undefined]);

  // Another look by swiping sideways on the time. The old one fades away over the new.
  const [before, setBefore] = useState(look), fade = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (before === look) return; fade.setValue(1); Animated.timing(fade, { toValue: 0, duration: 650, useNativeDriver: Platform.OS !== 'web' }).start(() => setBefore(look)); }, [look]);
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderRelease: (_, g) => { const s = latest.current; if (s && Math.abs(g.dx) > 45) put({ ...s, look: LOOKS[(LOOKS.indexOf(lookOf(s.look)) + (g.dx < 0 ? 1 : LOOKS.length - 1)) % LOOKS.length].name }); },
  }), [put]);

  const tops = !shown ? [box.h * 0.79, box.h * 0.89] : save ? topsFor(list.length, end, inset.top) : [box.h * 0.66, box.h * 0.83], last = shown && save ? end : box.h + 30, high = save && shown ? tall : box.h;
  return (
    <View style={{ flex: 1, backgroundColor: look.bands[0], alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' }} onLayout={e => { const { width: w, height: h } = e.nativeEvent.layout; setBox(b => (b.w === w && b.h >= h ? b : { w, h })); }}>
        {!ready ? null : (
          <ScrollView testID="page" scrollEnabled={!!save && shown} showsVerticalScrollIndicator={false} bounces={false} scrollEventThrottle={32} onScroll={e => { const y = e.nativeEvent.contentOffset.y + 7, p = starts.filter(t => t <= y).length - 1; if (p !== part) setPart(Math.max(0, p)); }}>
            {/* Until the loading page is gone the waves lie where it has them (tools/load.html). */}
            <View style={[{ width: box.w, height: high, overflow: 'hidden' }, Platform.OS === 'web' ? ({ touchAction: 'pan-y' } as object) : null]} {...(save ? swipe.panHandlers : null)}>
              <Bands look={look} width={box.w} height={box.h} tops={tops} end={last} />
              {before !== look ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: box.w, height: box.h, opacity: fade }}><Bands look={before} width={box.w} height={box.h} tops={tops} end={last} /></Animated.View> : null}
              {!shown ? null : !save ? <Welcome now={now} onStart={put} /> : <>
                <Time parts={list} look={look} width={box.w} height={end} ahead={save.since > now} />
                <View style={{ position: 'absolute', left: 24, top: end + 22 }}><Appear after={620}><Today look={look} on={!!save.days[today]} width={box.w - 48} onPress={() => onDay(today)} /></Appear></View>
              </>}
            </View>
            {save && shown ? <>
              <Section color={colours[1]} width={box.w} turn={1} onTop={y => { starts[1] = y; }}><Lungs ms={minute - save.since} before={save.past.length > 0} look={look} width={box.w} /></Section>
              <Section color={colours[2]} width={box.w} turn={-1} onTop={y => { starts[2] = y; }}><Stats save={save} now={minute} look={look} width={box.w} onHabits={habits} /></Section>
              <Section color={colours[3]} width={box.w} turn={1} last={inset.bottom + 30} onTop={y => { starts[3] = y; }}>
                <Calendar look={look} days={save.days} first={firstDay(save)} today={today} width={box.w} onDay={onDay} />
                <Pressable testID="menu" onPress={() => setMenu('list')} accessibilityRole="button" style={{ marginTop: 40, padding: 12 }}><T size={15} color={look.on[0]} center style={{ opacity: 0.85 }}>Quit date, habits, looks, or if you smoked</T></Pressable>
              </Section>
            </> : null}
          </ScrollView>
        )}
        {save && shown ? <Menu page={menu} go={setMenu} save={save} now={now} put={put} /> : null}
      </View>
      <Loading ready={ready} onGone={() => setShown(true)} />
    </View>
  );
}
