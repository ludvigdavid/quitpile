// Draws the pile on the iPhone: all sprites in one call, handed over as one picture per frame. The still coins are recorded once.
import { BlendMode, Canvas, ClipOp, FilterMode, MipmapMode, Picture, Skia, useImage, type SkCanvas, type SkPicture, type SkRect, type SkRSXform } from '@shopify/react-native-skia';
import { useCallback, useMemo, useRef } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import type { Sim } from './sim';
import { eachMoving, eachStill, PX, SPRITES, type Put } from './sprites';

const rects: Record<string, SkRect> = {};
const rect = (n: string) => (rects[n] ??= Skia.XYWHRect(SPRITES[n][0], SPRITES[n][1], SPRITES[n][2], SPRITES[n][3]));
const paint = Skia.Paint();
const SAMPLING = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

export const useSurface = (width: number, height: number) => {
  const image = useImage(require('../../assets/atlas.png'));
  const empty = useMemo(() => { const r = Skia.PictureRecorder(); r.beginRecording(Skia.XYWHRect(0, 0, 1, 1)); return r.finishRecordingAsPicture(); }, []);
  const picture = useSharedValue<SkPicture>(empty);
  const kept = useRef<{ coins: Sim['still'] | null; picture: SkPicture }>({ coins: null, picture: empty });
  const draw = useCallback((sim: Sim) => {
    if (!image) return;
    const record = (each: (put: Put) => void, before?: (c: SkCanvas) => void) => {
      const rec = Skia.PictureRecorder(), canvas = rec.beginRecording(Skia.XYWHRect(0, 0, width, height));
      const src: SkRect[] = [], dst: SkRSXform[] = [];
      before?.(canvas);
      each((name, x, y, cos, sin) => {
        const r = SPRITES[name], c = cos / PX, s = sin / PX, cx = r[2] / 2, cy = r[3] / 2;
        src.push(rect(name)); dst.push(Skia.RSXform(c, s, x - c * cx + s * cy, y - s * cx - c * cy));
      });
      if (src.length) canvas.drawAtlas(image, src, dst, paint, BlendMode.Src, undefined, SAMPLING);
      return rec.finishRecordingAsPicture();
    };
    if (kept.current.coins !== sim.still) kept.current = { coins: sim.still, picture: record(put => eachStill(sim.still, sim.r, sim.floor, put)) };
    picture.value = record(put => eachMoving(sim, put), c => {
      c.save(); c.clipRect(Skia.XYWHRect(0, 0, width, sim.floor), ClipOp.Intersect, true); c.translate(0, (sim.stillLift + sim.dip)); c.drawPicture(kept.current.picture); c.restore();
    });
  }, [image, picture, width, height]);
  return { ready: !!image, draw, view: <Canvas style={{ width, height }}><Picture picture={picture} /></Canvas> };
};
