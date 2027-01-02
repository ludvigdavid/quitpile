import type { Hard } from '../engine/badges';

/** At most this many pieces at a time, so quick presses stay smooth. */
export const MOST = 160;
export type Throw = (from: { x: number; y: number }, how?: { /** How many pieces. */ n?: number; /** Of what it is thrown from. */ width?: number; /** ms. */ wait?: number; /** More than 0 adds a trumpet. */ hard?: Hard; /** Without a sound. */ silent?: boolean; /** Bursts in every direction, with torn wrapping paper in these colours among it. */ paper?: string[] }) => void;
/** Where a finger pressed, or the middle of the screen when a key did. */
export const spot = (e: { nativeEvent: { pageX?: number; pageY?: number } } | undefined, screen: { width: number; height: number }) => { const { pageX: x, pageY: y } = e?.nativeEvent ?? {}; return x && y ? { x, y } : { x: screen.width / 2, y: screen.height / 2 }; };
