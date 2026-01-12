# Backend

Comandos úteis:

- Instalar dependências:

```bash
cd backend
npm install
```

- Rodar migrações:

```bash
npm run db:migrate
```

- Criar admin (defina `ADMIN_PASS` antes):

```bash
ADMIN_PASS=yourpassword npm run create-admin
```

- Rodar servidor em dev:

```bash
npm run dev
```

Notas:
- O backend usa SQLite em `backend/data/app.db` por padrão.
- Configure `JWT_SECRET` em `.env` para produção.
# Backend (sqlite3)
Compatível com Node 22 (Windows) sem compilar C++.

## Como iniciar
```
cd backend
npm install
cp .env.example .env
npm run dev
```
Servidor: http://localhost:3001