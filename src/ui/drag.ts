import { useMemo, useRef, type RefObject } from 'react';
import { PanResponder, type GestureResponderEvent, type ViewProps } from 'react-native';

export type Drag = { start: () => void; /** How far from where it began. */ move: (dx: number, dy: number) => void; end: () => void };
const HOLD = 320, SLIP = 8; // ms, px
/** Hold, then drag. Until the hold is over the page scrolls as usual. */
export const useDrag = (_box: RefObject<unknown>, drag: Drag): ViewProps => {
  const d = useRef(drag); d.current = drag;
  return useMemo(() => {
    let x = 0, y = 0, on = false, id: ReturnType<typeof setTimeout> | undefined; const up = () => { clearTimeout(id); if (on) { on = false; d.current.end(); } }, at = (e: GestureResponderEvent) => [e.nativeEvent.pageX - x, e.nativeEvent.pageY - y] as const;
    const pan = PanResponder.create({ onMoveShouldSetPanResponderCapture: () => on, onPanResponderMove: e => { if (on) d.current.move(...at(e)); }, onPanResponderRelease: up, onPanResponderTerminate: up, onPanResponderTerminationRequest: () => false, onShouldBlockNativeResponder: () => true });
    return { ...pan.panHandlers, onTouchStart: e => { x = e.nativeEvent.pageX; y = e.nativeEvent.pageY; clearTimeout(id); id = setTimeout(() => { on = true; d.current.start(); }, HOLD); }, onTouchMove: e => { if (!on && Math.hypot(...at(e)) > SLIP) clearTimeout(id); }, onTouchEnd: up, onTouchCancel: () => { if (!on) clearTimeout(id); } };
  }, []);
};
