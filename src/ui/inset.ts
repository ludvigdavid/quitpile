import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The room the phone needs along its edges. On the web also EDGE at the top, where tools/web.sh puts a solid strip (#edge) so iOS doesn't blur what is there. */
const EDGE = Platform.OS === 'web' ? 14 : 0;
export const useInset = () => { const i = useSafeAreaInsets(); return { ...i, top: i.top + EDGE }; };
/** The bar at the bottom, with its buttons above the iPhone's home line. Pages scroll behind it, so they end with this much room. */
export const BUBBLE = 48;
export const useMenu = () => { const low = Math.max(10, useInset().bottom - 6); return { low, tall: 10 + BUBBLE + low }; };
