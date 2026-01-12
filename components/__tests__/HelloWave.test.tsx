import * as React from 'react';
import { render } from '@testing-library/react-native';
import { HelloWave } from '../HelloWave';

describe('HelloWave', () => {
  it('renderiza corretamente', () => {
    const { getByTestId } = render(<HelloWave />);
    expect(getByTestId('hello-wave')).toBeTruthy();
  });
});
