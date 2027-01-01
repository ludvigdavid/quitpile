import { Pressable, View } from 'react-native';
import { BUBBLE, useMenu } from './inset';
import { Icon, type IconName } from './parts';
import { C } from './theme';

const TABS: [IconName, string][] = [['home', 'Home'], ['calendar', 'Calendar'], ['savings', 'Savings'], ['settings', 'Settings']];

/** The pages as icons in round bubbles, on a bar a shade deeper than the lowest wave. */
export const Menu = ({ tab, width, onTab }: { tab: IconName; width: number; onTab: (t: IconName) => void }) => {
  const { low, tall } = useMenu();
  return (
    <View style={{ position: 'absolute', left: 0, bottom: 0, width, height: tall, backgroundColor: C.bar }}>
      <View accessibilityRole="tablist" style={{ position: 'absolute', left: 14, right: 14, bottom: low, flexDirection: 'row' }}>
        {TABS.map(([id, text]) => (
          <Pressable key={id} testID={'tab-' + id} onPress={() => onTab(id)} accessibilityRole="tab" accessibilityLabel={text} accessibilityState={{ selected: tab === id }} style={{ flex: 1, alignItems: 'center' }}>
            <View style={{ width: BUBBLE, height: BUBBLE, borderRadius: BUBBLE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === id ? C.card : 'rgba(255,255,255,0.28)' }}><Icon name={id} color={tab === id ? C.berry : C.ink} width={tab === id ? 2.3 : 1.9} /></View>
          </Pressable>
        ))}
      </View>
    </View>
  );
};
