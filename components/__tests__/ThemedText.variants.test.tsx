import * as React from 'react';
import { render } from '@testing-library/react-native';
import { ThemedText } from '../ThemedText';

// mocka a função de tema para cobrir ambos os lados
jest.mock('../../hooks/useThemeColor', () => ({
  useThemeColor: (_props: any, _name: string) => '#000000',
}));

describe('ThemedText variants', () => {
  it('renderiza default', () => {
    const { getByText } = render(<ThemedText>texto</ThemedText>);
    expect(getByText('texto')).toBeTruthy();
  });

  it('renderiza title', () => {
    const { getByText } = render(<ThemedText type="title">titulo</ThemedText>);
    expect(getByText('titulo')).toBeTruthy();
  });
});
