// Draws the pile in the web preview with the browser's own canvas: lighter than Skia's WebAssembly, and no 8 MB download.
import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import type { Sim } from './sim';
import { eachMoving, eachStill, PX, SPRITES, type Put } from './sprites';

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
  const kept = useRef<{ coins: Sim['still'] | null; canvas: HTMLCanvasElement | null }>({ coins: null, canvas: null });
  const draw = useCallback((sim: Sim) => {
    const g = canvas.current?.getContext('2d'), img = image.current;
    if (!g || !img) return;
    const putOn = (to: CanvasRenderingContext2D): Put => (name, x, y, c, s) => {
      const [sx, sy, sw, sh] = SPRITES[name], w = sw / PX, h = sh / PX;
      to.setTransform(c * DENSITY, s * DENSITY, -s * DENSITY, c * DENSITY, x * DENSITY, y * DENSITY);
      to.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    };
    const k = kept.current;
    if (k.coins !== sim.still) {
      k.coins = sim.still; k.canvas ??= document.createElement('canvas');
      k.canvas.width = Math.round(width * DENSITY); k.canvas.height = Math.round(sim.floor * DENSITY);
      eachStill(sim.still, sim.r, sim.floor, putOn(k.canvas.getContext('2d')!));
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, width * DENSITY, height * DENSITY);
    if (k.canvas && sim.still.length) {
      const down = Math.round((sim.stillLift + sim.dip) * DENSITY), h = k.canvas.height - Math.max(0, down); // what is below the floor stays hidden
      g.drawImage(k.canvas, 0, 0, k.canvas.width, h, 0, down, k.canvas.width, h);
    }
    eachMoving(sim, putOn(g));
  }, [width, height]);
  return { ready, draw, view: createElement('canvas', { ref: canvas, width: Math.round(width * DENSITY), height: Math.round(height * DENSITY), style: { width, height, display: 'block' } }) };
};
