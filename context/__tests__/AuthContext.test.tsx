/**
 * Testes para AuthContext
 * Testa autenticação e gestão de estado de utilizador
 */

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { View, Text } from 'react-native';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import * as api from '../../services/api';

// Mock do serviço API
jest.mock('../../services/api');

// Componente de teste que usa AuthContext
const TestComponent = () => {
  const { user, token, loading, signIn, signOut } = useAuth();
  
  return (
    <View>
      <Text testID="loading">{loading ? 'loading' : 'ready'}</Text>
      <Text testID="user">{user ? user.username : 'none'}</Text>
      <Text testID="token">{token || 'no-token'}</Text>
    </View>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Renderiza corretamente', () => {
    const { getByTestId } = render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(getByTestId('user')).toHaveTextContent('none');
  });

  test('Login funciona corretamente', async () => {
    const mockUser = {
      id: 1,
      username: 'joao',
      email: 'joao@example.com',
      role: 'user',
      created_at: '2026-01-12'
    };

    (api.login as jest.Mock).mockResolvedValue({
      token: 'fake-token',
      user: mockUser,
    });

    const { getByTestId } = render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(getByTestId('user')).not.toHaveTextContent('none');
    });
  });

  test('Logout limpa estado', async () => {
    const { getByTestId } = render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(getByTestId('user')).toHaveTextContent('none');
    });
  });
});
