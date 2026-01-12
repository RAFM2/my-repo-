import { useColorScheme } from '../useColorScheme';
import { renderHook } from '@testing-library/react-hooks';

describe('useColorScheme', () => {
  it('retorna light como padrão', () => {
    const { result } = renderHook(() => useColorScheme());
    expect(result.current).toBe('light');
  });
});
