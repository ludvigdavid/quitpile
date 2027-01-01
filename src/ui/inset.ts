import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The room the phone needs along its edges. On the web also EDGE at the top, where tools/web.sh puts a solid strip (#edge) so iOS doesn't blur what is there. */
const EDGE = Platform.OS === 'web' ? 14 : 0;
export const useInset = () => { const i = useSafeAreaInsets(); return { ...i, top: i.top + EDGE }; };
