import { Pressable, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { BUBBLE, useMenu } from './inset';
import { Icon, type IconName } from './parts';
import { C } from './theme';

const TABS: [IconName, string][] = [['home', 'Home'], ['calendar', 'Calendar'], ['savings', 'Savings'], ['settings', 'Settings']];
const FLOOR = '#F2CCC8'; // the lowest wave

/** The pages as icons in round bubbles, straight on the background. What scrolls behind them fades into the lowest wave first. */
export const Menu = ({ tab, width, onTab }: { tab: IconName; width: number; onTab: (t: IconName) => void }) => {
  const { low, tall } = useMenu(), fade = tall + 22;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, bottom: 0, width, height: fade }}>
      {tab === 'home' ? null : <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: 0 }}><Svg width={width} height={fade}><Defs><LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={FLOOR} stopOpacity={0} /><Stop offset="0.42" stopColor={FLOOR} stopOpacity={0.94} /><Stop offset="1" stopColor={FLOOR} /></LinearGradient></Defs><Rect width={width} height={fade} fill="url(#fade)" /></Svg></View>}
      <View accessibilityRole="tablist" style={{ position: 'absolute', left: 14, right: 14, bottom: low, flexDirection: 'row' }}>
        {TABS.map(([id, text]) => (
          <Pressable key={id} testID={'tab-' + id} onPress={() => onTab(id)} accessibilityRole="tab" accessibilityLabel={text} accessibilityState={{ selected: tab === id }} style={{ flex: 1, alignItems: 'center' }}>
            <View style={{ width: BUBBLE, height: BUBBLE, borderRadius: BUBBLE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === id ? C.card : 'rgba(255,255,255,0.32)' }}><Icon name={id} color={tab === id ? C.berry : C.soft} width={tab === id ? 2.3 : 1.9} /></View>
          </Pressable>
        ))}
      </View>
    </View>
  );
};
