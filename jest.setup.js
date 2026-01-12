/**
 * Jest Setup File
 * Configuração global para todos os testes
 */

// Mock de console methods
global.console = {
  ...console,
  // Ignore erros esperados durante testes
  error: jest.fn(),
  warn: jest.fn(),
};

// Mock do AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

// Mock do Expo Router
jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  })),
  usePathname: jest.fn(() => '/'),
  useLocalSearchParams: jest.fn(() => ({})),
  Slot: jest.fn(() => null),
  Stack: jest.fn(({ children }) => children),
}));

// Mock do React Native Paper
jest.mock('react-native-paper', () => ({
  Button: jest.fn(() => null),
  Text: jest.fn(({ children }) => children),
  TextInput: jest.fn(() => null),
  Card: jest.fn(({ children }) => children),
  Avatar: jest.fn(() => null),
  ActivityIndicator: jest.fn(() => null),
  Portal: jest.fn(({ children }) => children),
  Dialog: jest.fn(() => null),
  List: jest.fn(() => null),
  Chip: jest.fn(() => null),
}));

// Mock do Safe Area Context
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
  useSafeAreaInsets: jest.fn(() => ({
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  })),
}));

// Aumentar timeout para testes de rede
jest.setTimeout(10000);
