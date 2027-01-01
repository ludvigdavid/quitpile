import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { Bank } from '../bank/Bank';
import { useInset } from '../ui/inset';
import { Button, T } from '../ui/parts';
import { C } from '../ui/theme';

const none = () => {};
/** The first thing a new user sees. The texts come in once the loading page is gone. */
export const Welcome = ({ width, height, shown, onNext }: { width: number; height: number; shown: boolean; onNext: () => void }) => {
  const inset = useInset(), v = useRef(new Animated.Value(0)).current, floor = height - 170 - inset.bottom;
  useEffect(() => { if (shown) Animated.timing(v, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }).start(); }, [shown, v]);
  const come = { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] };
  return (
    <View style={{ width, height }}>
      <Animated.View style={[{ paddingTop: inset.top + 76, paddingHorizontal: 30, gap: 6 }, come]}>
        <T size={46} w="heavy" center>Quitpile</T>
        <T size={18} color={C.soft} center>Quit smoking.{'\n'}Watch your savings grow.</T>
      </Animated.View>
      <Bank ref={null} width={width} height={height} top={inset.top + 190} floor={floor} active sound haptics full onValue={none} />
      <Animated.View style={[{ position: 'absolute', left: 24, right: 24, top: floor + 50 }, come]}><Button text="Get started" id="welcome" onPress={onNext} /></Animated.View>
    </View>
  );
};
