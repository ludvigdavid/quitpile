import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import type { IconName } from './icons';
import { Icon } from './icons';
import { useInset } from './inset';
import { T } from './parts';
import { useTaste } from './taste';
import { C } from './theme';

export const TABS = [['home', 'clock', 'Counter'], ['stats', 'chart', 'Statistics'], ['calendar', 'calendar', 'Calendar'], ['badges', 'medal', 'Badges']] as const satisfies readonly (readonly [string, IconName, string])[];
export type Tab = (typeof TABS)[number][0];
export const useTabsHigh = () => 62 + Math.max(4, useInset().bottom - 6);
const One = ({ id, icon, name, on, onPress }: { id: Tab; icon: IconName; name: string; on: boolean; onPress: () => void }) => {
  const { accent, tint } = useTaste(), v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { Animated.spring(v, { toValue: on ? 1 : 0, speed: 16, bounciness: on ? 12 : 0, useNativeDriver: Platform.OS !== 'web' }).start(); }, [on]);
  return (
    <Pressable testID={'tab-' + id} onPress={onPress} accessibilityRole="tab" accessibilityLabel={name} accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', paddingTop: 8 }}>
      <View style={{ width: 56, height: 32, alignItems: 'center', justifyContent: 'center' }}><Animated.View style={{ position: 'absolute', width: 56, height: 32, borderRadius: 16, backgroundColor: tint, opacity: v, transform: [{ scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }} /><Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }] }}><Icon name={icon} size={23} color={on ? accent : C.soft} /></Animated.View></View>
      <T exact size={12} w={on ? 'heavy' : 'bold'} color={on ? accent : C.soft}>{name}</T>
    </Pressable>
  );
};
export const Tabs = ({ tab, go }: { tab: Tab; go: (t: Tab) => void }) => <View accessibilityRole="tablist" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: useTabsHigh(), flexDirection: 'row', backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, borderColor: C.line, zIndex: 3 }}>{TABS.map(([id, icon, name]) => <One key={id} id={id} icon={icon} name={name} on={id === tab} onPress={() => go(id)} />)}</View>;
