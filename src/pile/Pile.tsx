import { Canvas, Picture, Skia, useImage, FilterMode, MipmapMode, BlendMode, type SkPicture, type SkRSXform, type SkRect } from '@shopify/react-native-skia';
import { Accelerometer } from 'expo-sensors';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { feel } from '../native/feel';
import atlas from './atlas.json';
import { Sim } from './sim';

export type PileHandle = { rain(coins: number, total: number, delay?: number): void; settle(total: number): void; fill(total: number): void; confetti(x: number, y: number): void; wake(): void };
type Props = { width: number; height: number; floor: number; start: number; active: boolean; sound: boolean; haptics: boolean };

const P = atlas.pixelsPerPoint;
const RECTS: Record<string, SkRect> = {}, SIZE: Record<string, number[]> = atlas.sprites;
const rect = (name: string) => (RECTS[name] ??= Skia.XYWHRect(SIZE[name][0], SIZE[name][1], SIZE[name][2], SIZE[name][3]));
const web = Platform.OS === 'web';

/** The money, drawn over the whole screen without catching touches, plus a touch surface from the top to the floor. */
export const Pile = forwardRef<PileHandle, Props>(function Pile({ width, height, floor, start, active, sound, haptics }, ref) {
  const image = useImage(require('../../assets/atlas.png'));
  const empty = useMemo(() => draw(null, null, width, height), [width, height]);
  const picture = useSharedValue<SkPicture>(empty);
  const first = useRef(start);
  const sim = useMemo(() => { const s = new Sim(width, floor); s.fill(first.current); return s; }, [width, floor]);
  const set = useRef({ sound, haptics }); set.current = { sound, haptics };
  const wakeLoop = useRef(() => {});
  const asked = useRef(false), last = useRef({ x: 0, y: 0, moved: 0 });

  useImperativeHandle(ref, () => ({
    rain: (c, t, d) => { first.current = t; sim.rain(c, t, d); wakeLoop.current(); },
    settle: t => { first.current = t; sim.settle(t); wakeLoop.current(); },
    fill: t => { first.current = t; sim.fill(t); wakeLoop.current(); },
    confetti: (x, y) => { sim.confetti(x, y); wakeLoop.current(); },
    wake: () => wakeLoop.current(),
  }), [sim]);

  useEffect(() => {
    sim.onHit = (kind, force) => feel.hit(kind, force, set.current);
    sim.onSwap = () => feel.swap(set.current);
  }, [sim]);

  // Runs only while something moves, so a resting pile costs no battery.
  useEffect(() => {
    if (!image || !active) return;
    let id = 0, prev = 0, still = 0;
    const old: SkPicture[] = [];
    const frame = (now: number) => {
      sim.advance(prev ? now - prev : 16.7); prev = now;
      const pic = draw(sim, image, width, height);
      picture.value = pic;
      if (web) { old.push(pic); if (old.length > 4) old.shift()!.dispose(); }
      still = sim.busy ? 0 : still + 1;
      id = still > 20 ? 0 : requestAnimationFrame(frame);
    };
    const go = () => { still = 0; if (!id) { prev = 0; id = requestAnimationFrame(frame); } };
    wakeLoop.current = go; go();
    const sub = AppState.addEventListener('change', s => { if (s === 'active') go(); });
    return () => { wakeLoop.current = () => {}; sub.remove(); cancelAnimationFrame(id); };
  }, [sim, image, active, width, height, picture]);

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
        onResponderGrant={e => { last.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, moved: 0 }; }}
        onResponderMove={e => {
          const { pageX: x, pageY: y, locationX: lx, locationY: ly } = e.nativeEvent, l = last.current, dx = x - l.x, dy = y - l.y;
          l.x = x; l.y = y; l.moved += Math.abs(dx) + Math.abs(dy);
          sim.push(lx, ly + floor * 0.35, dx, dy); wakeLoop.current();
        }}
        onResponderRelease={e => {
          if (last.current.moved < 8) { sim.poke(e.nativeEvent.locationX, e.nativeEvent.locationY + floor * 0.35); wakeLoop.current(); }
          if (web && !asked.current) { asked.current = true; Accelerometer.requestPermissionsAsync().catch(() => {}); } // Safari wants a tap first
        }}
      />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Canvas style={{ width, height }}><Picture picture={picture} /></Canvas>
      </View>
    </View>
  );
});

const paint = Skia.Paint();
function draw(sim: Sim | null, image: ReturnType<typeof useImage>, w: number, h: number): SkPicture {
  const rec = Skia.PictureRecorder(), canvas = rec.beginRecording(Skia.XYWHRect(0, 0, w, h));
  if (sim && image) {
    const src: SkRect[] = [], dst: SkRSXform[] = [];
    const put = (name: string, x: number, y: number, angle: number, scale: number) => {
      const r = SIZE[name], s = scale / P, c = Math.cos(angle) * s, n = Math.sin(angle) * s, cx = r[2] / 2, cy = r[3] / 2;
      src.push(rect(name)); dst.push(Skia.RSXform(c, n, x - c * cx + n * cy, y - n * cx - c * cy));
    };
    for (const i of sim.items) {
      const { position: p, angle: a } = i.body, c = Math.cos(a), s = Math.sin(a);
      const tilt = Math.round(Math.abs(Math.sin(i.flip)) * 7);
      put(i.kind === 'coin' ? 'coin' + Math.max(tilt, i.rest) : i.kind, p.x + i.ox * c - i.oy * s, p.y + i.ox * s + i.oy * c, a, sim.scale * (i.dying || 1));
    }
    for (const b of sim.bits) {
      const size = b.size * Math.min(1, b.life / 20);
      if (b.star) put('star', b.x, b.y, b.a, size);
      else put(`conf${b.colour}_${[0, 1, 2][Math.min(2, Math.floor(Math.abs(Math.sin(b.flip)) * 3))]}`, b.x, b.y, b.a, size);
    }
    if (src.length) canvas.drawAtlas(image, src, dst, paint, BlendMode.Src, undefined, { filter: FilterMode.Linear, mipmap: MipmapMode.None });
  }
  return rec.finishRecordingAsPicture();
}
