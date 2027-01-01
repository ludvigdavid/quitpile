import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { clock, counted, firstDay, key, mark } from './engine/time';
import { useNow, useSave } from './store';
import { Bands } from './ui/Bands';
import { Calendar } from './ui/Calendar';
import { Dots } from './ui/Dots';
import { Drifter } from './ui/Drifter';
import { colourEdge } from './ui/edge';
import { Edge } from './ui/Edge';
import { useInset } from './ui/inset';
import { Loading } from './ui/Loading';
import { lookOf, LOOKS } from './ui/looks';
import { Lungs } from './ui/Lungs';
import { Menu, type MenuPage } from './ui/Menu';
import { Icon } from './ui/parts';
import { Section, SNAP, useRoom, Wave } from './ui/Section';
import { Stats } from './ui/Stats';
import { fontOf, loadFont, PACES, paceOf, Taste } from './ui/taste';
import { Appear, Clock, Time, topsFor } from './ui/Time';
import { Today } from './ui/Today';
import { noMarking } from './ui/touch';
import { Welcome } from './ui/Welcome';

noMarking();
/** A keyboard may make the page lower. The pages keep their height then. */
const typing = () => Platform.OS === 'web' && document.activeElement?.tagName === 'INPUT';
export default function App() {
  return <SafeAreaProvider><StatusBar style="light" /><Main /></SafeAreaProvider>;
}
function Main() {
  const [fonts, setFonts] = useState(false), [save, put] = useSave(), inset = useInset();
  const [box, setBox] = useState({ w: 0, h: 0 }), [shown, setShown] = useState(false), [menu, setMenu] = useState<MenuPage | null>(null), [part, setPart] = useState(0);
  const now = useNow(part < 2 ? 1000 : 60000), at = useRef(new Animated.Value(0)).current, pages = useRef<ScrollViewInstance>(null); // money and the calendar need no seconds
  const look = lookOf(save?.look ?? ''), ready = fonts && save !== undefined && box.w > 0;
  const font = fontOf(save?.font), pace = PACES[paceOf(save?.pace)], taste = useMemo(() => ({ font, pace }), [font, pace]), known = save !== undefined;
  useEffect(() => { if (known) loadFont(font).catch(() => {}).then(() => setFonts(true)); }, [known]); // only her font, so the page opens fast
  const latest = useRef(save); latest.current = save;
  const room = useRoom(), rest = useRoom(true), end = box.h - room.bottom - 106, tall = box.h - room.top - room.bottom,
    colours = [look.bands[0], look.bands[2], look.bands[1], look.bands[0]], list = save ? counted(save, now) : [], today = key(new Date(now)), line = save ? clock(save, now) : null, minute = Math.floor(now / 6e4) * 6e4;
  const onDay = useCallback((d: string) => { const s = latest.current; if (s) put(mark(s, d)); }, [put]), habits = useCallback(() => setMenu('habits'), []);
  useEffect(() => { if (save !== undefined) colourEdge(colours[part], [look.bands[0], look.bands[1], look.bands[2], look.page, look.on[0]]); }, [part, look, save === undefined]);

  // Another look by swiping sideways on the time. The old one fades away over the new.
  const [before, setBefore] = useState(look), fade = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (before === look) return; fade.setValue(1); Animated.timing(fade, { toValue: 0, duration: 650, useNativeDriver: Platform.OS !== 'web' }).start(() => setBefore(look)); }, [look]);
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderRelease: (_, g) => { const s = latest.current; if (s && Math.abs(g.dx) > 45) put({ ...s, look: LOOKS[(LOOKS.indexOf(lookOf(s.look)) + (g.dx < 0 ? 1 : LOOKS.length - 1)) % LOOKS.length].name }); },
  }), [put]);

  const tops = !shown ? [box.h * 0.79, box.h * 0.89] : save ? topsFor(list.length, end, inset.top) : [box.h * 0.66, box.h * 0.83], last = shown && save ? end : box.h + 30;
  const turns = [1, 1, -1, 1] as const, back = <>
    <Bands look={look} width={box.w} height={box.h} tops={tops} end={last} />
    {before !== look ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: box.w, height: box.h, opacity: fade }}><Bands look={before} width={box.w} height={box.h} tops={tops} end={last} /></Animated.View> : null}
  </>;
  return (
    <Taste value={taste}><View style={{ flex: 1, backgroundColor: look.bands[0], alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' }} onLayout={e => { const { width: w, height: h } = e.nativeEvent.layout; if (!typing()) setBox(b => (b.w === w && b.h === h ? b : { w, h })); }}>
        {!ready ? null : (
          <ScrollView testID="page" scrollEnabled={!!save && shown} showsVerticalScrollIndicator={false} bounces={false} scrollEventThrottle={16} ref={pages as never} onScroll={e => { const y = e.nativeEvent.contentOffset.y / box.h, p = Math.max(0, Math.min(3, Math.round(y))); at.setValue(y); if (p !== part) setPart(p); if (p && save && !save.swiped) put({ ...save, swiped: true }); }} pagingEnabled={Platform.OS !== 'web'} style={Platform.OS === 'web' ? ({ scrollSnapType: 'y mandatory', overscrollBehavior: 'none' } as object) : undefined}>
            {/* Until the loading page is gone the waves lie where it has them (tools/load.html). */}
            <View style={[{ width: box.w, height: box.h, overflow: 'hidden' }, SNAP, Platform.OS === 'web' ? ({ touchAction: 'pan-y' } as object) : null]} {...(save ? swipe.panHandlers : null)}>
              {back}
              {!shown ? null : !save ? <Welcome now={now} onStart={put} /> : <>
                <Time parts={list} look={look} width={box.w} height={end} ahead={save.since > now} />
                {line ? <View style={{ position: 'absolute', left: 0, top: end + 13 }}><Appear after={560}><Clock {...line} look={look} width={box.w} /></Appear></View> : null}
                <View style={{ position: 'absolute', left: 24, top: end + 44 }}><Appear after={620}>{save.since > now ? null : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Today look={look} on={!!save.days[today]} width={box.w - 92} onPress={() => onDay(today)} />
                  <Pressable testID="settings" onPress={() => setMenu('list')} accessibilityRole="button" accessibilityLabel="Settings" hitSlop={6} style={{ width: 50, height: 58, alignItems: 'center', justifyContent: 'center' }}><Icon name="gear" color={look.soft} size={27} /></Pressable></View>}</Appear></View>
              </>}
            </View>
            {save && shown ? <>
              <Section height={box.h} color={colours[1]} width={box.w} turn={turns[1]}><Lungs height={tall} ms={now - save.since} before={save.past.length > 0} look={look} width={box.w} /></Section>
              <Section height={box.h} color={colours[2]} width={box.w} turn={turns[2]}><Stats height={tall} save={save} at={minute} look={look} width={box.w} onHabits={habits} /></Section>
              <Section height={box.h} color={colours[3]} width={box.w} turn={turns[3]} last>
                <Calendar height={box.h - rest.top - rest.bottom} look={look} days={save.days} first={firstDay(save)} today={today} width={box.w} onDay={onDay} />
              </Section>
            </> : null}
          </ScrollView>
        )}
        {save && shown && !save.swiped ? <View pointerEvents="none" style={{ position: 'absolute', bottom: 9 + inset.bottom * 0.6, left: 0, right: 0, alignItems: 'center' }}><Drifter x={0} y={6} time={0.9 * pace}><Icon name="down" size={24} width={2.6} color={look.on[2]} /></Drifter></View> : null}
        {save && shown ? <Dots at={at} page={part} go={i => pages.current?.scrollTo({ y: i * box.h, animated: true })} /> : null}
        {save && shown ? <Menu page={menu} go={setMenu} save={save} now={now} put={put} /> : null}
      </View>
      {ready ? <Edge width={box.w} height={box.h * 4}>
        <View style={{ width: box.w, height: box.h, overflow: 'hidden' }}>{back}</View>
        {save && shown ? [1, 2, 3].map(i => <View key={i} style={{ width: box.w, height: box.h, backgroundColor: colours[i] }}><Wave color={colours[i]} width={box.w} turn={turns[i]} /></View>) : null}
      </Edge> : null}
      <Loading ready={ready} onGone={() => setShown(true)} />
    </View></Taste>
  );
}
