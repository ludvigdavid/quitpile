import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync().catch(() => {});
/** On the phone the splash screen stays until the first page is drawn, in the same berry. */
export const Loading = ({ ready, onGone }: { ready: boolean; onGone: () => void }) => {
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}).then(onGone); }, [ready]);
  return null;
};
