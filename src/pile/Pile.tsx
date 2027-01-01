import { Accelerometer } from 'expo-sensors';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';
import { MOVING } from '../engine/pile';
import { T } from '../ui/parts';
import { C } from '../ui/theme';
import { feel } from '../native/feel';
import { FEELS, STANDARD, type FeelName } from './feels';
import { Sim } from './sim';
import { useSurface } from './surface';

export type PileHandle = { rain(coins: number, total: number, delay?: number): void; settle(total: number): void; fill(total: number): void; confetti(x: number, y: number): void; wake(): void };
type Props = { width: number; height: number; floor: number; /** Where the texts above the pile end. */ top: number; start: number; active: boolean; sound: boolean; haptics: boolean; meter?: boolean; /** How many coins may move at the same time. */ limit?: number; feeling?: FeelName; /** New coins have landed: how much of the rain, 1 with the last coin. */ onLand?: (part: number) => void };

const web = Platform.OS === 'web';

/** The money, drawn over the whole screen without catching touches, plus a touch surface from the top to the floor. */
export const Pile = forwardRef<PileHandle, Props>(function Pile({ width, height, floor, top, start, active, sound, haptics, meter, limit = MOVING, feeling = STANDARD, onLand }, ref) {
  const { ready, draw, view } = useSurface(width, height);
  const [reading, setReading] = useState('');
  const first = useRef(start);
  const sim = useMemo(() => { const s = new Sim(width, floor, floor - top, limit); s.fill(first.current); return s; }, [width, floor, top, limit]);
  const set = useRef({ sound, haptics, onLand }); set.current = { sound, haptics, onLand };
  const wakeLoop = useRef(() => {});
  const asked = useRef(false), last = useRef({ x: 0, y: 0 });

  useImperativeHandle(ref, () => ({
    rain: (c, t, d) => { first.current = t; sim.rain(c, t, d); wakeLoop.current(); },
    settle: t => { first.current = t; sim.settle(t); wakeLoop.current(); },
    fill: t => { first.current = t; sim.fill(t); wakeLoop.current(); },
    confetti: (x, y) => { sim.confetti(x, y); wakeLoop.current(); },
    wake: () => wakeLoop.current(),
  }), [sim]);

  useEffect(() => {
    sim.onHit = hit => feel.hit(hit, set.current);
    sim.onLand = part => { if (part === 1) feel.last(set.current); set.current.onLand?.(part); };
  }, [sim]);
  useEffect(() => { sim.setFeel(FEELS[feeling]); wakeLoop.current(); }, [sim, feeling]);

  // Runs only while something moves, so a resting pile costs no battery.
  useEffect(() => {
    if (!ready || !active) return;
    let id = 0, prev = 0, still = 0;
    const m = { frames: 0, since: 0, physics: 0, drawing: 0, worst: 0 };
    const frame = (now: number) => {
      const gap = prev ? now - prev : 16.7, a = meter ? performance.now() : 0;
      sim.advance(gap); prev = now;
      const b = meter ? performance.now() : 0;
      draw(sim);
      if (meter) {
        m.frames++; m.since += gap; m.physics += b - a; m.drawing += performance.now() - b; m.worst = Math.max(m.worst, gap);
        if (m.since > 500) {
          setReading(`${Math.round(m.frames * 1000 / m.since)} fps, slowest frame ${Math.round(m.worst)} ms\nphysics ${(m.physics / m.frames).toFixed(1)} ms, drawing ${(m.drawing / m.frames).toFixed(1)} ms, ${sim.items.length} moving\n${sim.items.length + sim.still.length} of ${String(sim.total).replace(/\B(?=(\d{3})+$)/g, ' ')} coins drawn`);
          m.frames = m.since = m.physics = m.drawing = m.worst = 0;
        }
      }
      still = sim.busy ? 0 : still + 1;
      id = still > 20 ? 0 : requestAnimationFrame(frame);
    };
    const go = () => { still = 0; if (!id) { prev = 0; id = requestAnimationFrame(frame); } };
    wakeLoop.current = go; go();
    const sub = AppState.addEventListener('change', s => { if (s === 'active') go(); });
    return () => { wakeLoop.current = () => {}; sub.remove(); cancelAnimationFrame(id); };
  }, [sim, ready, draw, active, meter]);

  // Tilting the phone moves the money.
  useEffect(() => {
    if (!active) return;
    let sub: { remove(): void } | null = null, x = 0, y = 1;
    try {
      Accelerometer.setUpdateInterval(50);
      sub = Accelerometer.addListener(a => {
        const gx = web ? Math.sin(a.x) : a.x, gy = web ? Math.sin(a.y) : -a.y;
        x += (gx - x) * 0.3; y += (gy - y) * 0.3;
        sim.tilt(x, y); if (sim.busy) wakeLoop.current();
      });
    } catch { /* no sensor here */ }
    return () => sub?.remove();
  }, [sim, active]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View
        style={{ position: 'absolute', left: 0, top: floor * 0.35, width, height: floor * 0.65 }}
        testID="pile" accessible accessibilityLabel="Your money pile. Tap it to make the money jump."
        onStartShouldSetResponder={() => active} onMoveShouldSetResponder={() => active}
        onResponderGrant={e => { // at the touch itself, not when the finger leaves
          last.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
          sim.poke(e.nativeEvent.locationX, e.nativeEvent.locationY + floor * 0.35); wakeLoop.current();
        }}
        onResponderMove={e => {
          const { pageX: x, pageY: y, locationX: lx, locationY: ly } = e.nativeEvent, l = last.current, dx = x - l.x, dy = y - l.y;
          l.x = x; l.y = y;
          sim.push(lx, ly + floor * 0.35, dx, dy); wakeLoop.current();
        }}
        onResponderRelease={() => {
          if (web && !asked.current) { asked.current = true; Accelerometer.requestPermissionsAsync().catch(() => {}); } // Safari wants a tap first
        }}
      />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {view}
        {meter && reading ? <View style={{ position: 'absolute', left: 10, top: floor - 68, backgroundColor: 'rgba(255,255,255,.85)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}><T size={13} w="bold" color={C.berry}>{reading}</T></View> : null}
      </View>
    </View>
  );
});
