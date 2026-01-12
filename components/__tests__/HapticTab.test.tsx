import * as React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Platform } from 'react-native';

// mock do expo-haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light' },
}));

import { HapticTab } from '../HapticTab';
import * as Haptics from 'expo-haptics';

describe('HapticTab', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renderiza corretamente com children', () => {
    const { getByTestId } = render(
      <HapticTab>
        <></>
      </HapticTab>
    );
    expect(getByTestId('haptic-tab')).toBeTruthy();
  });

  it('chama Haptics no iOS ao pressionar', () => {
    Platform.OS = 'ios';
    const { getByTestId } = render(
      <HapticTab>
        <></>
      </HapticTab>
    );
    fireEvent(getByTestId('haptic-tab'), 'pressIn');
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });

  it('não chama Haptics no Android', () => {
    Platform.OS = 'android';
    const { getByTestId } = render(
      <HapticTab>
        <></>
      </HapticTab>
    );
    fireEvent(getByTestId('haptic-tab'), 'pressIn');
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });
});
