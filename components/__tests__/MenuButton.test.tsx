import * as React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import  MenuButton  from '../MenuButton';

describe('MenuButton', () => {
  it('renderiza e reage ao clique', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<MenuButton onPress={onPress} />);
    const button = getByTestId('menu-button');
    fireEvent.press(button);
    expect(onPress).toHaveBeenCalled();
  });
});
