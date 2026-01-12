import React from 'react';
import { render } from '@testing-library/react-native';
import TabBarBackground from '../ui/TabBarBackground'; // ✅ import default

describe('TabBarBackground', () => {
  it('renderiza corretamente', () => {
    const { toJSON } = render(<TabBarBackground />);
    expect(toJSON()).toBeTruthy();
  });
});
