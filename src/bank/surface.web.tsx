// Draws the coins and the confetti on the web with the browser's own canvas: lighter than Skia's WebAssembly, and no 8 MB download.
import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import type { Flow } from './flow';
import { each, PX, SPRITES } from './sprites';

const source = require('../../assets/atlas.png') as string | { uri: string };
const DENSITY = Math.min(2, window.devicePixelRatio || 1); // 3x costs more than twice as many pixels and can't be told apart in motion

export const useSurface = (width: number, height: number) => {
  const canvas = useRef<HTMLCanvasElement>(null), image = useRef<HTMLImageElement | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const i = new window.Image();
    i.onload = () => { image.current = i; setReady(true); };
    i.src = typeof source === 'string' ? source : source.uri;
  }, []);
  const draw = useCallback((flow: Flow) => {
    const g = canvas.current?.getContext('2d'), img = image.current;
    if (!g || !img) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, width * DENSITY, height * DENSITY);
    each(flow, (name, x, y, c, s) => {
      const [sx, sy, sw, sh] = SPRITES[name], w = sw / PX, h = sh / PX;
      g.setTransform(c * DENSITY, s * DENSITY, -s * DENSITY, c * DENSITY, x * DENSITY, y * DENSITY);
      g.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    });
  }, [width, height]);
  return { ready, draw, view: createElement('canvas', { ref: canvas, width: Math.round(width * DENSITY), height: Math.round(height * DENSITY), style: { width, height, display: 'block' } }) };
};
