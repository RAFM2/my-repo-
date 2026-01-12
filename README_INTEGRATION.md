# Pack de Integração (Backend + Services + .env)

## Estrutura
Coloca o conteúdo deste zip na **raiz** do teu projeto Expo:
```
react-native_app/
├─ app/
├─ backend/
├─ services/
├─ .env
└─ ...
```

## Passos
1) Backend:
```
cd backend
npm install
cp .env.example .env
npm run dev
```
Abre http://localhost:3001/api/health para testar.

2) Expo:
- O ficheiro `.env` já está incluído com `EXPO_PUBLIC_API_URL=http://localhost:3001`.
- Reinicia o Expo com cache limpa:
```
npx expo start -c
```

3) Usa as funções no app:
```ts
import { login, register, getMe, getMessages, createMessage } from '../services/api';
```

Se fores usar dispositivo físico, troca o `.env` do Expo para o teu IP da máquina:
```
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3001
```