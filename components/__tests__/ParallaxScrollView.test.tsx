import * as React from 'react';
import { render } from '@testing-library/react-native';

// mock de reanimated (evita crashes no Jest)
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated/mock');
  return {
    ...actual,
    useSharedValue: jest.fn(() => ({ value: 0 })),
    useAnimatedRef: jest.fn(() => ({})),
    useScrollViewOffset: jest.fn(() => ({ value: 0 })),
    useAnimatedStyle: jest.fn(() => ({})),
    interpolate: jest.fn((v) => v),
  };
});

// mock do hook de tab bar
jest.mock('../ui/useBottomTabOverflow', () => jest.fn(() => 24));

// mock do ThemedView
jest.mock('../ThemedView', () => ({
  ThemedView: ({ children }: any) => <>{children}</>,
}));

import ParallaxScrollView from '../ParallaxScrollView'; // ✅ default export

describe('ParallaxScrollView', () => {
  it('renderiza sem crashar', () => {
    const { getByTestId } = render(
      <ParallaxScrollView
        headerImage={<></>}
        headerBackgroundColor={{ dark: '#000', light: '#fff' }}
      >
        <></>
      </ParallaxScrollView>
    );

    // verifica se o scroll view existe
    expect(getByTestId('parallax-scroll')).toBeTruthy();
  });
});
