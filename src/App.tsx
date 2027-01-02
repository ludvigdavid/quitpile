import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, ScrollView, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { badges } from './engine/badges';
import { arrange, type PartId } from './engine/home';
import { due, type Reward } from './engine/rewards';
import { key, mark, type Save } from './engine/time';
import { useNow, useSave } from './store';
import { Badges, Unlocked } from './ui/Badges';
import { Calendar } from './ui/Calendar';
import { ConfettiLayer, party, useScreen } from './ui/Confetti';
import { keepLook } from './ui/colour';
import { Home } from './ui/Home';
import { useInset } from './ui/inset';
import { Loading } from './ui/Loading';
import { Gift } from './ui/Rewards';
import { hush } from './ui/sound';
import { Settings } from './ui/Settings';
import { Stats } from './ui/Stats';
import { Tabs, useTabsHigh, type Tab } from './ui/Tabs';
import { loadFont, lookFor, Taste } from './ui/taste';
import { C } from './ui/theme';
import { noMarking } from './ui/touch';
import { Welcome } from './ui/Welcome';

noMarking();
/** A keyboard may make the page lower. The pages keep their height then. */
const typing = () => Platform.OS === 'web' && document.activeElement?.tagName === 'INPUT';
export default function App() {
  return <SafeAreaProvider><Main /></SafeAreaProvider>;
}
function Main() {
  const [save, put, beta] = useSave(), [fonts, setFonts] = useState(false), [box, setBox] = useState({ w: 0, h: 0 }), [shown, setShown] = useState(false), [tab, setTab] = useState<Tab>('home'), [set, setSet] = useState(false), [open, setOpen] = useState<string>(), [fresh, setFresh] = useState<string[]>([]), [gift, setGift] = useState<string>(), [spotlight, setSpotlight] = useState<string>(), scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const now = useNow(tab === 'home' && !set ? 1000 : 60000), inset = useInset(), screen = useScreen(), bar = useTabsHigh(), known = save !== undefined, night = useColorScheme() === 'dark', dark = save?.theme ? save.theme === 'dark' : night, taste = useMemo(() => lookFor(save?.font, save?.look, dark), [save?.font, save?.look, dark]), ready = fonts && known && box.w > 0;
  const latest = useRef(save), minute = Math.floor(now / 6e4) * 6e4, today = key(new Date(now)); latest.current = save;
  useEffect(() => { if (known) loadFont(taste.font).catch(() => {}).then(() => setFonts(true)); }, [known]); // only her font, so the page opens fast
  useEffect(() => { if (known) keepLook(taste.fill, C.page, dark, save?.theme); }, [known, taste, save?.theme]);
  useEffect(() => { if (shown) hush(!!save?.quiet); }, [shown, save?.quiet]);
  const onDay = useCallback((d: string) => { const s = latest.current; if (s) put(mark(s, d)); }, [put]), badgesPage = useCallback(() => setTab('badges'), []), waiting = useCallback((r: Reward) => { if (!r.badge) { setGift(r.id); return; } setFresh([]); const s = latest.current; if (s?.beta && s.who !== 'mine') put({ ...s, who: 'mine' }); setSpotlight(r.badge); setTab('badges'); }, [put]), lift = useCallback((y: number) => { setSpotlight(undefined); scroll.current?.scrollTo({ y, animated: true }); }, []), order = useCallback((ids: PartId[]) => { const s = latest.current; if (s) put(arrange(s, ids)); }, [put]), habits = useCallback(() => { setOpen('habits'); setSet(true); }, []);
  const go = (t: Tab) => { setOpen(undefined); setSet(false); setSpotlight(undefined); setTab(t); }, whole = save ? Math.max(minute, Math.min(save.since, now)) : 0;
  const got = useMemo(() => (save ? badges(save, whole).filter(b => b.on) : []), [save, whole]), ids = got.map(b => b.id).join();
  // New badges are shown once. Those that are there the first time come without a word, and one that Undo took away can come again.
  useEffect(() => {
    const s = latest.current; if (!s || !shown) return;
    const has = ids ? ids.split(',') : [], more = s.seen ? has.filter(i => !s.seen!.includes(i)) : [], keep = () => { const l = latest.current; if (l && l.seen?.join() !== ids) put({ ...l, seen: has }); };
    setFresh(f => f.filter(i => has.includes(i)));
    if (!more.length) { keep(); return; }
    const id = setTimeout(() => { setFresh(more); keep(); }, 900); return () => clearTimeout(id); // after the confetti has gone up
  }, [ids, shown, !!save]);
  const page = (s: Save) => set ? <Settings save={s} now={now} put={put} beta={beta} onBadges={() => go('badges')} width={box.w} open={open} onBack={() => { setOpen(undefined); setSet(false); }} /> : tab === 'stats' ? <Stats save={s} now={whole} onHabits={habits} /> : tab === 'calendar' ? <Calendar save={s} today={today} width={box.w} onDay={onDay} /> : <Badges onOpen={setGift} spotlight={spotlight} onSpotlight={lift} beta={beta} save={s} put={put} now={whole} width={box.w} onHabits={habits} />;
  return (
    <Taste value={taste}><StatusBar style={dark ? 'light' : 'dark'} /><View style={{ flex: 1, backgroundColor: C.page, alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' }} onLayout={e => { const { width: w, height: h } = e.nativeEvent.layout; if (!typing()) setBox(b => (b.w === w && b.h === h ? b : { w, h })); }}>
        {!ready || !shown ? null : !save ? <Welcome now={now} onStart={s => { put(s); party({ x: screen.width / 2, y: screen.height * 0.6 }, { n: 80, width: 300, wait: 450 }); }} /> : <>
          {tab === 'home' && !set ? <Home save={save} now={now} width={box.w} height={box.h - bar - inset.top} top={inset.top} bottom={bar} onDay={onDay} onHabits={habits} onSettings={() => setSet(true)} onBadges={badgesPage} onWaiting={waiting} onArrange={order} />
            : <ScrollView ref={scroll} key={set ? 'settings' : tab} testID="page" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: inset.top + 12, paddingBottom: bar + 22, paddingHorizontal: 20, gap: 12 }}>{page(save)}</ScrollView>}
          <Tabs tab={tab} go={go} />
          <Gift save={save} now={whole} put={put} by={gift} onDone={() => setGift(undefined)} onBadge={() => setFresh([])} />
          {fresh.length && !due(save, whole).some(r => fresh.includes(r.badge ?? '')) && got.some(b => fresh.includes(b.id)) ? <Unlocked key={fresh.join()} fresh={got.filter(b => fresh.includes(b.id))} bottom={bar} onOpen={() => { setFresh([]); go('badges'); }} onGone={() => setFresh([])} /> : null}
        </>}
      </View>
      <ConfettiLayer />
      <Loading ready={ready} onGone={() => setShown(true)} />
    </View></Taste>
  );
}
