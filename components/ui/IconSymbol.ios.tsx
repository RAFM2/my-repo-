import React from 'react';
import { Platform, OpaqueColorValue, StyleProp, TextStyle } from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { Text } from 'react-native';

const Mat = (MaterialIcons as any) || ((p: any) => <Text>{p.name}</Text>);
const Fea = (Feather as any) || ((p: any) => <Text>{p.name}</Text>);
import { SymbolWeight } from 'expo-symbols';

// Mapeamento de ícones (para coerência entre plataformas)
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
} as const;

export type IconSymbolName = keyof typeof MAPPING;

type IconSymbolProps = {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>; // ✅ corrigido
  weight?: SymbolWeight;
};

export default function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: IconSymbolProps) {
  if (Platform.OS === 'ios') {
    return <Mat color={color} size={size} name={MAPPING[name]} style={style} />;
  }
  return <Fea color={color} size={size} name={MAPPING[name]} style={style} />;
}
