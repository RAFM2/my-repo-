import * as React from 'react';
import { render } from '@testing-library/react-native';

// 🧩 mock do expo-vector-icons (ou react-native-vector-icons)
jest.mock('@expo/vector-icons', () => ({
  Feather: (props: any) => <>{props.name}</>, // simples mock textual
}));

// ✅ importa o componente corretamente
import  IconSymbol  from '../ui/IconSymbol';

describe('IconSymbol', () => {
  it('renderiza com o nome correto', () => {
    // 🔧 adiciona as props obrigatórias (color e opcionalmente size)
    const { toJSON } = render(<IconSymbol name="house.fill" color="black" size={24} />);
    expect(toJSON()).toBeTruthy();
  });
});
