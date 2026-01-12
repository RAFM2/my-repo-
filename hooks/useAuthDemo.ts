import { useState } from 'react';
import { login, getMe } from '../services/api';

export default function useAuthDemo() {
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<any>(null);

  async function doLogin() {
    try {
      const res = await login('demo', '123456');
      setToken(res.token);

      const profile = await getMe(res.token);
      setMe(profile.user);

      console.log('Utilizador autenticado:', profile.user);
    } catch (error) {
      console.error('Erro no login:', error);
    }
  }

  return { token, me, doLogin };
}
