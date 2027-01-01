import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { useStill } from '../back/Drifter';
import pig from '../bank/pig.json';
import { C } from './theme';

const W = 200, H = W * pig.ratio, ROUND = 2000, LANDED = 0.82, COIN = 31, useNativeDriver = true; // W is also the size on the splash screen (app.json), so one turns into the other
/** A coin drops into the pig until the app is ready, then the page fades away. The web has its own, tools/load.html. */
export const Loading = ({ ready, onGone }: { ready: boolean; onGone: () => void }) => {
  const still = useStill(), [gone, setGone] = useState(false), since = useRef(Date.now()), t = useRef(new Animated.Value(0)).current, page = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (still) return;
    const a = Animated.loop(Animated.timing(t, { toValue: 1, duration: ROUND, easing: Easing.linear, useNativeDriver }));
    a.start(); return () => a.stop();
  }, [still, t]);
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => Animated.timing(page, { toValue: 0, duration: 600, useNativeDriver }).start(() => { setGone(true); onGone(); }), still ? 0 : (() => { const at = ((Date.now() - since.current) % ROUND) / ROUND; return at < LANDED ? (LANDED - at) * ROUND : 0; })());
    return () => clearTimeout(id);
  }, [ready]);
  if (gone) return null;
  const slot = H * pig.slotY, [fx, fy, fw, fh] = pig.front.map(v => v * W);
  return (
    <Animated.View pointerEvents={ready ? 'none' : 'auto'} accessibilityLabel="Loading" onLayout={() => { SplashScreen.hideAsync().catch(() => {}); }} style={[StyleSheet.absoluteFill, { backgroundColor: C.bg, opacity: page, alignItems: 'center', justifyContent: 'center' }]}>
      <View style={{ width: W, height: H }}>
        <Image source={require('../../assets/pig.png')} style={{ width: W, height: H }} />
        {still ? null : <Animated.Image source={require('../../assets/money/coin.png')} style={{ position: 'absolute', left: W * pig.slotX - COIN / 2, top: slot - COIN / 2, width: COIN, height: COIN, opacity: t.interpolate({ inputRange: [0, 0.53, 0.54, 1], outputRange: [1, 1, 0, 0] }), transform: [{ translateY: t.interpolate({ inputRange: [0, 0.15, 0.3, 0.44, 0.53, 1], outputRange: [-520, -440, -250, -14, 17, 17] }) }] }} />}
        <Image source={require('../../assets/pig-front.png')} style={{ position: 'absolute', left: fx, top: fy, width: fw, height: fh }} />
      </View>
    </Animated.View>
  );
};
