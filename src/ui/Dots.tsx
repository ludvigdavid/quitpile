import { Animated, Pressable, View } from 'react-native';

const NAMES = ['Time', 'Lungs', 'Money', 'Calendar'], STEP = 15, LONG = 20, SMALL = 6;
/** Which page is showing. The long one follows the finger, and a tap goes there. at: the place in pages, 0 to 3. */
export const Dots = ({ at, page, go }: { at: Animated.Value; page: number; go: (page: number) => void }) => (
  <View pointerEvents="box-none" style={{ position: 'absolute', right: 0, top: 0, bottom: 0, justifyContent: 'center' }}>
    <View pointerEvents="none" style={{ position: 'absolute', right: 4, width: 12, height: 3 * STEP + LONG + 6, borderRadius: 6, backgroundColor: 'rgba(61,36,49,0.38)' }} />
    <View style={{ height: 3 * STEP + LONG + 6, width: 20, paddingVertical: 3 }}>
      {NAMES.map((name, i) => <Animated.View key={name} style={{ height: at.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [STEP, LONG, STEP], extrapolate: 'clamp' }) }}>
        <Pressable testID={'dot-' + i} onPress={() => go(i)} accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ selected: i === page }} style={{ flex: 1, alignItems: 'flex-end', justifyContent: 'center', paddingRight: 7 }}>
          <Animated.View style={{ width: SMALL, borderRadius: SMALL / 2, backgroundColor: '#FFFFFF', height: at.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [SMALL, LONG - 2, SMALL], extrapolate: 'clamp' }), opacity: at.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [0.75, 1, 0.75], extrapolate: 'clamp' }) }} />
        </Pressable>
      </Animated.View>)}
    </View>
  </View>
);
