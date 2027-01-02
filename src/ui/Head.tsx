import { View } from 'react-native';
import { Bubble } from './Cell';
import type { IconName } from './icons';
import { T } from './parts';
import { C } from './theme';
/** The first line of a cell in Settings. */
export const Head = ({ icon, name, value }: { icon: IconName; name: string; value?: string }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Bubble name={icon} /><T size={17} w="heavy" style={{ flex: 1 }}>{name}</T>{value ? <T size={15} color={C.soft}>{value}</T> : null}</View>;
