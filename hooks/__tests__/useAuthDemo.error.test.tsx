import { renderHook, act } from '@testing-library/react-native';
import useAuthDemo from '../useAuthDemo';

jest.spyOn(console, 'error').mockImplementation(() => {}); // silencia log

jest.mock('../../services/api', () => ({
  login: jest.fn(async () => { throw new Error('bad'); }),
  getMe: jest.fn(),
}));

describe('useAuthDemo (erro)', () => {
  it('não seta token/me quando login falha', async () => {
    const { result } = renderHook(() => useAuthDemo());
    await act(async () => { await result.current.doLogin(); });
    expect(result.current.token).toBeNull();
    expect(result.current.me).toBeNull();
  });
});
