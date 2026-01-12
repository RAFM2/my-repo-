import * as React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Platform } from 'react-native';

// mock do expo-router
jest.mock('expo-router', () => ({
  Link: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}));

// mock do expo-web-browser
jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(),
}));

import { openBrowserAsync } from 'expo-web-browser';
import { ExternalLink } from '../ExternalLink';

describe('ExternalLink', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('abre o browser no nativo', () => {
    Platform.OS = 'android';
    const { getByTestId } = render(<ExternalLink href="https://ex.com">Ir</ExternalLink>);
    const link = getByTestId('external-link');
    // ✅ simula evento com preventDefault
    fireEvent.press(link, { preventDefault: jest.fn() });
    expect(openBrowserAsync).toHaveBeenCalledWith('https://ex.com');
  });

  it('não chama openBrowserAsync no web', () => {
    Platform.OS = 'web';
    const { getByTestId } = render(<ExternalLink href="https://ex.com">Ir</ExternalLink>);
    const link = getByTestId('external-link');
    fireEvent.press(link, { preventDefault: jest.fn() });
    expect(openBrowserAsync).not.toHaveBeenCalled();
  });
});
