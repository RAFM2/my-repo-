import {
  register,
  login,
  getMe,
  updateMe,
  getMessages,
  createMessage,
} from '../api';

// Guarda o original do fetch para repor depois
const originalFetch = global.fetch as any;

afterEach(() => {
  (global.fetch as any) = originalFetch;
  jest.clearAllMocks();
});

describe('API service', () => {
  it('login ok', async () => {
    (global.fetch as any) = jest.fn(async () => ({
      ok: true,
      json: async () => ({ token: 'fake-token' }),
    })) as any;

    const res = await login('user', 'pass');
    expect(res.token).toBe('fake-token');
  });

  it('login erro', async () => {
    (global.fetch as any) = jest.fn(async () => ({
      ok: false,
      text: async () => 'Bad login',
    })) as any;

    await expect(login('user', 'pass')).rejects.toThrow('Bad login');
  });

  it('register ok', async () => {
    (global.fetch as any) = jest.fn(async () => ({
      ok: true,
      json: async () => ({
        user: { id: 1, username: 'demo', email: 'a@a.com', birthDate: null, citizenCard: null, created_at: 'x' },
      }),
    })) as any;

    const r = await register('demo', '123');
    expect(r.user.username).toBe('demo');
  });

  it('getMe ok', async () => {
    (global.fetch as any) = jest.fn(async () => ({
      ok: true,
      json: async () => ({ user: { id: 1, username: 'demo', email: null, birthDate: null, citizenCard: null, created_at: 'x' } }),
    })) as any;

    const r = await getMe('token');
    expect(r.user.id).toBe(1);
  });

  it('updateMe ok', async () => {
    (global.fetch as any) = jest.fn(async () => ({
      ok: true,
      json: async () => ({ user: { id: 1, username: 'demo', email: 'b@b.com', birthDate: null, citizenCard: null, created_at: 'x' } }),
    })) as any;

    const r = await updateMe('token', { email: 'b@b.com' });
    expect(r.user.email).toBe('b@b.com');
  });

  it('getMessages ok', async () => {
    (global.fetch as any) = jest.fn(async () => ({
      ok: true,
      json: async () => ({ items: [{ id: 1, text: 'hello', created_at: 'x' }] }),
    })) as any;

    const r = await getMessages('token');
    expect(r.items[0].text).toBe('hello');
  });

  it('createMessage ok', async () => {
    (global.fetch as any) = jest.fn(async () => ({
      ok: true,
      json: async () => ({ items: [{ id: 1, text: 'new', created_at: 'x' }] }),
    })) as any;

    const r = await createMessage('token', 'new');
    expect(r.items[0].text).toBe('new');
  });

  it('createMessage erro', async () => {
    (global.fetch as any) = jest.fn(async () => ({
      ok: false,
      text: async () => 'Falhou',
    })) as any;

    await expect(createMessage('token', 'new')).rejects.toThrow('Falhou');
  });
});
