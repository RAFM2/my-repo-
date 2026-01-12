import { useColorScheme as _useColorScheme } from 'react-native';

/**
 * Retorna o tema atual do dispositivo ('light' ou 'dark').
 * Se não conseguir detectar, retorna 'light' por padrão.
 */
export function useColorScheme() {
  return _useColorScheme() || 'light';
}

export default useColorScheme;
