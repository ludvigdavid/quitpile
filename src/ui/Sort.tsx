import { createContext, type ComponentRef, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, View } from 'react-native';
import { useDrag } from './drag';
import { tick } from './feel';
import { useStill } from './motion';
import { C } from './theme';

/** True while something is being dragged and just after, so letting go doesn't also press what lies under the finger. */
export const Held = createContext<{ current: boolean }>({ current: false });
type Rect = { x: number; y: number; w: number; h: number };
const useNativeDriver = Platform.OS !== 'web';
const Slot = ({ id, width, lifted, at, children, onRect, drag }: { id: string; width: number; lifted: boolean; at: Animated.ValueXY; children: ReactNode; onRect: (r: Rect) => void; drag: { start: () => void; move: (x: number, y: number) => void; end: () => void } }) => {
  const box = useRef<ComponentRef<typeof View>>(null), hand = useDrag(box, drag), up = useRef(new Animated.Value(0)).current, still = useStill();
  useLayoutEffect(() => { Animated.timing(up, { toValue: lifted ? 1 : 0, duration: still ? 0 : 160, useNativeDriver }).start(); }, [lifted]);
  return (
    <View ref={box} testID={'sort-' + id} {...hand} onLayout={e => { const { x, y, width: w, height: h } = e.nativeEvent.layout; onRect({ x, y, w, h }); }} style={{ width, zIndex: lifted ? 10 : 0 }}>
      <Animated.View style={{ borderRadius: 22, backgroundColor: lifted ? C.card : undefined, boxShadow: lifted ? '0px 2px 6px rgba(24,32,48,0.10), 0px 14px 30px rgba(24,32,48,0.20)' : undefined, transform: [{ translateX: at.x }, { translateY: at.y }, { scale: up.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] }) }] }}>{children}</Animated.View>
    </View>
  );
};
/** Parts that change places when one is held and dragged. In one column they may differ in height; in more they are alike. */
export const Sort = <I extends string>({ items, cols = 1, gap = 0, width, onOrder, onDragging }: { items: { id: I; node: ReactNode }[]; cols?: number; gap?: number; width: number; onOrder: (ids: I[]) => void; onDragging?: (on: boolean) => void }) => {
  const held = useRef(false), still = useStill(), ids = items.map(i => i.id), rects = useRef<Record<string, Rect>>({}).current, values = useRef<Record<string, Animated.ValueXY>>({}).current, [up, setUp] = useState<I>(), first = useRef(ids), now = useRef(ids), at = (id: string) => (values[id] ??= new Animated.ValueXY());
  const places = (order: string[]) => { let y = 0; return Object.fromEntries(order.map((id, i) => { const r = rects[id] ?? { x: 0, y: 0, w: 0, h: 0 }, p = { x: (i % cols) * (r.w + gap), y }; if (i % cols === cols - 1) y += r.h + gap; return [id, p]; })); };
  const off = (id: string, order: string[]) => { const a = places(first.current)[id], b = places(order)[id]; return { x: b.x - a.x, y: b.y - a.y }; }, glide = (id: string, toValue: { x: number; y: number }, then?: () => void) => Animated.timing(at(id), { toValue, duration: still ? 0 : 190, useNativeDriver }).start(then);
  // In the new order everything lies where it was dragged to, so nothing may be moved any more
  useLayoutEffect(() => { for (const id of Object.keys(values)) values[id].setValue({ x: 0, y: 0 }); first.current = ids; now.current = ids; setUp(undefined); }, [ids.join()]);
  const drag = (id: I) => ({
    start: () => { if (held.current) return; held.current = true; first.current = ids; now.current = ids; tick(); setUp(id); onDragging?.(true); },
    move: (x: number, y: number) => {
      if (!held.current) return; at(id).setValue({ x: cols > 1 ? x : 0, y });
      const from = places(first.current)[id], r = rects[id], mx = from.x + r.w / 2 + (cols > 1 ? x : 0), my = from.y + r.h / 2 + y, rest = now.current.filter(i => i !== id); let best = now.current, least = Infinity;
      for (let i = 0; i <= rest.length; i++) { const order = [...rest.slice(0, i), id, ...rest.slice(i)], p = places(order)[id], far = Math.hypot(p.x + r.w / 2 - mx, p.y + r.h / 2 - my); if (far < least - 1) { least = far; best = order; } }
      if (best.join() === now.current.join()) return; now.current = best; tick(); for (const i of rest) glide(i, off(i, best));
    },
    end: () => { glide(id, off(id, now.current), () => { if (now.current.join() === first.current.join()) setUp(undefined); else onOrder(now.current); }); onDragging?.(false); setTimeout(() => { held.current = false; }, 250); },
  });
  return <Held value={held}><View style={{ width, flexDirection: 'row', flexWrap: 'wrap', gap }}>{items.map(({ id, node }) => <Slot key={id} id={id} width={(width - gap * (cols - 1)) / cols} lifted={up === id} at={at(id)} onRect={r => { rects[id] = r; }} drag={drag(id)}>{node}</Slot>)}</View></Held>;
};
