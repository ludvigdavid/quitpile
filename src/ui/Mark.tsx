import Svg, { Path, Rect } from 'react-native-svg';
import { useTaste } from './taste';
import { C, mix } from './theme';

/** The app's sign: four cells, and the last one is ticked. tools/icon.mjs and tools/load.html draw the same. */
export const Mark = ({ size }: { size: number }) => {
  const { fill } = useTaste();
  return <Svg width={size} height={size} viewBox="0 0 100 100">{[[6, 6, 0.3], [53, 6, 0.55], [6, 53, 0.78]].map(([x, y, k]) => <Rect key={k} x={x} y={y} width={41} height={41} rx={13} fill={mix(C.page, fill, k)} />)}<Rect x={53} y={53} width={41} height={41} rx={13} fill={fill} /><Path d="M63.500 74.500L70.500 81.500L84 67" stroke="#fff" strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>;
};
