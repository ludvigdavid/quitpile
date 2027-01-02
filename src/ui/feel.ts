import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
/** A light tap in the hand, on the phone. */
export const tick = () => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
