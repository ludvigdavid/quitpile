// Draws the coins and the confetti on the iPhone: all sprites in one call, handed over as one picture per frame.
import { BlendMode, Canvas, FilterMode, MipmapMode, Picture, Skia, useImage, type SkPicture, type SkRect, type SkRSXform } from '@shopify/react-native-skia';
import { useCallback, useMemo } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import type { Flow } from './flow';
import { each, PX, SPRITES } from './sprites';

const rects: Record<string, SkRect> = {};
const rect = (n: string) => (rects[n] ??= Skia.XYWHRect(SPRITES[n][0], SPRITES[n][1], SPRITES[n][2], SPRITES[n][3]));
const paint = Skia.Paint();
const SAMPLING = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

export const useSurface = (width: number, height: number) => {
  const image = useImage(require('../../assets/atlas.png'));
  const empty = useMemo(() => { const r = Skia.PictureRecorder(); r.beginRecording(Skia.XYWHRect(0, 0, 1, 1)); return r.finishRecordingAsPicture(); }, []);
  const picture = useSharedValue<SkPicture>(empty);
  const draw = useCallback((flow: Flow) => {
    if (!image) return;
    const rec = Skia.PictureRecorder(), canvas = rec.beginRecording(Skia.XYWHRect(0, 0, width, height));
    const src: SkRect[] = [], dst: SkRSXform[] = [];
    each(flow, (name, x, y, cos, sin) => {
      const r = SPRITES[name], c = cos / PX, s = sin / PX, cx = r[2] / 2, cy = r[3] / 2;
      src.push(rect(name)); dst.push(Skia.RSXform(c, s, x - c * cx + s * cy, y - s * cx - c * cy));
    });
    if (src.length) canvas.drawAtlas(image, src, dst, paint, BlendMode.Src, undefined, SAMPLING);
    picture.value = rec.finishRecordingAsPicture();
  }, [image, picture, width, height]);
  return { ready: !!image, draw, view: <Canvas style={{ width, height }}><Picture picture={picture} /></Canvas> };
};
