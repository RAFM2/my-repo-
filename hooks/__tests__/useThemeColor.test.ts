import { useThemeColor } from '../useThemeColor';
import { renderHook } from '@testing-library/react-hooks';

describe('useThemeColor', () => {
  it('retorna a cor correta', () => {
    const { result } = renderHook(() => useThemeColor({}, 'text'));
    expect(result.current).toBeTruthy();
  });
});
