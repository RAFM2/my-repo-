# 📖 Documentação Completa - Projeto PAWA v2.0

## 📑 Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura](#arquitetura)
3. [Instalação e Setup](#instalação-e-setup)
4. [Funcionalidades Implementadas](#funcionalidades-implementadas)
5. [Guias de Uso](#guias-de-uso)
6. [API Documentation](#api-documentation)
7. [Testes](#testes)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)
10. [Contribuição](#contribuição)

---

## 🎯 Visão Geral

**PAWA** é uma plataforma de gestão e comunicação para a **Associação Amigos de Guide**, desenvolvida em React Native com backend em Express.js.

### Versão 2.0 - Novas Funcionalidades
- ✅ **Documentação API Swagger/OpenAPI**
- ✅ **Testes Unitários (Jest)**
- ✅ **Dashboard Admin com Gráficos**
- ✅ **Notificações Push (Firebase/Expo)**
- ✅ **Pagamentos Online (Stripe + MBWay)**
- ✅ **Backup Automático**
- ✅ **Testes E2E (Cypress)**

---

## 🏗️ Arquitetura

### Stack Tecnológico

**Frontend:**
- React Native + Expo
- TypeScript
- react-native-paper (UI)
- Expo Router (Navegação)
- axios (HTTP Client)

**Backend:**
- Node.js + Express.js
- SQLite3
- JWT (Autenticação)
- Stripe + EasyPay (Pagamentos)
- Expo Notifications (Push)

**DevOps:**
- Jest (Testes unitários)
- Cypress (Testes E2E)
- Swagger/OpenAPI (Documentação)
- GitHub Actions (CI/CD)

### Estrutura de Pastas

```
project-root/
├── app/                          # Páginas da aplicação
│   ├── admin/                   # Painel administrativo
│   │   ├── analytics.tsx        # Dashboard com gráficos (NEW)
│   │   ├── events.tsx
│   │   ├── payments.tsx
│   │   ├── reservations.tsx
│   │   └── users.tsx
│   ├── auth/                    # Autenticação
│   ├── eventos/                 # Gestão de eventos
│   ├── financeiro/              # Cotas e pagamentos
│   ├── contactos/               # Chat e contactos
│   └── paginas/                 # Páginas estáticas
├── components/                  # Componentes reutilizáveis
│   ├── MenuButton.tsx
│   ├── SideMenu.tsx
│   └── ui/
├── services/                    # Serviços HTTP e API
│   ├── api.ts
│   ├── payments.ts              # Pagamentos (NEW)
│   └── notifications.ts         # Push notifications (NEW)
├── context/                     # Contexto React
│   └── AuthContext.tsx
├── hooks/                       # Custom hooks
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── swagger.js           # Swagger config (NEW)
│   │   └── server.js
│   ├── backup.js                # Script backup (NEW)
│   └── data/
│       └── app.db
├── cypress/                     # Testes E2E (NEW)
│   ├── e2e/
│   │   ├── auth.cy.js
│   │   └── events.cy.js
│   └── support/
│       └── commands.js
└── TESTING_GUIDE.md             # Guia de testes (NEW)
```

---

## 🚀 Instalação e Setup

### Pré-requisitos
- Node.js >= 16.0.0
- npm >= 8.0.0
- Git

### 1. Clonar Repositório
```bash
git clone https://github.com/seu-repo/pawa.git
cd pawa
```

### 2. Instalar Dependências Frontend
```bash
npm install
```

### 3. Instalar Dependências Backend
```bash
cd backend
npm install
```

### 4. Configurar Variáveis de Ambiente

**Frontend (.env):**
```env
REACT_APP_API_URL=http://localhost:3001
EXPO_PUBLIC_API_URL=http://localhost:3001
```

**Backend (.env):**
```env
PORT=3001
NODE_ENV=development
JWT_SECRET=sua_chave_secreta_aqui

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...

# EasyPay (MBWay)
EASYPAY_API_KEY=sua_chave_easypay
EASYPAY_ACCOUNT_ID=sua_conta

# Expo Notifications
EXPO_ACCESS_TOKEN=seu_token_expo

# Database
DATABASE_PATH=./data/app.db
```

### 5. Iniciar Aplicação

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
npm start
```

---

## ✨ Funcionalidades Implementadas

### 1. Autenticação
- ✅ Registo com validação
- ✅ Login com JWT
- ✅ Logout funcional
- ✅ Persistência de sessão
- ✅ Edição de perfil

### 2. Gestão de Eventos
- ✅ Listagem com paginação
- ✅ Detalhes completos
- ✅ Eventos pagos e gratuitos
- ✅ Admin: Criar/Editar/Eliminar
- ✅ Imagens do servidor

### 3. Reservas
- ✅ Fazer reserva
- ✅ Cancelar reserva
- ✅ Histórico de reservas
- ✅ Admin: Gerir todas as reservas

### 4. Pagamentos
- ✅ Pagamento de cotas com múltiplos meses
- ✅ **Pagamento online com Stripe (NEW)**
- ✅ **Pagamento com MBWay/EasyPay (NEW)**
- ✅ Histórico de transações
- ✅ Recibos profissionais
- ✅ Admin: Confirmar/Rejeitar

### 5. Chat/Mensagens
- ✅ Envio de mensagens
- ✅ Histórico persistente
- ✅ Notificações
- ✅ Admin: Responder

### 6. Dashboard Admin
- ✅ Estatísticas gerais
- ✅ **Gráficos de performance (NEW)**
- ✅ **Análise mensal (NEW)**
- ✅ Distribuição de eventos
- ✅ Taxa de ocupação

### 7. Notificações
- ✅ **Notificações push com Expo (NEW)**
- ✅ **Diferentes tipos de alertas (NEW)**
- ✅ **Histórico de notificações (NEW)**
- ✅ **Admin pode enviar notificações (NEW)**

### 8. Backup
- ✅ **Backup automático do BD (NEW)**
- ✅ **Compressão de backups (NEW)**
- ✅ **Retenção de histórico (NEW)**
- ✅ **Restauração de backups (NEW)**

---

## 📖 Guias de Uso

### Documentação API - Swagger
1. Iniciar servidor: `npm start` (backend)
2. Abrir em navegador: `http://localhost:3001/api-docs`
3. Testar endpoints interativamente
4. Ver completo em: [API_DOCUMENTATION.md](./backend/API_DOCUMENTATION.md)

### Executar Testes
```bash
# Testes unitários
npm test

# Com cobertura
npm test -- --coverage

# Modo watch
npm test -- --watch

# Testes E2E
npm run cypress:open

# Testes E2E headless
npm run cypress:run
```

### Gerar Backups
```bash
# Backup agora
node backup.js

# Listar backups
node backup.js list

# Restaurar backup
node backup.js restore app-2026-01-12T10-30-45.db.gz
```

---

## 🔌 API Documentation

A documentação interativa está disponível em: `http://localhost:3001/api-docs`

### Endpoints Principais

#### Autenticação
- `POST /api/auth/register` - Registar
- `POST /api/auth/login` - Login
- `GET /api/me` - Dados utilizador
- `PUT /api/me` - Atualizar perfil

#### Eventos
- `GET /api/events` - Listar
- `POST /api/events` - Criar (admin)
- `GET /api/events/:id` - Detalhes
- `DELETE /api/events/:id` - Eliminar (admin)

#### Pagamentos
- `POST /api/payments/stripe/intent` - Criar pagamento Stripe
- `POST /api/payments/stripe/confirm` - Confirmar Stripe
- `POST /api/payments/mbway/create` - Criar MBWay
- `GET /api/payments/mbway/:id/status` - Status MBWay
- `GET /api/payments/history` - Histórico
- `POST /api/payments/:id/refund` - Reembolso

#### Notificações
- `POST /api/notifications/register` - Registar dispositivo
- `POST /api/notifications/send` - Enviar notificação (admin)
- `GET /api/notifications/unread` - Não lidas
- `PUT /api/notifications/:id/read` - Marcar como lida

---

## 🧪 Testes

### Cobertura de Testes

| Tipo | Status | Cobertura |
|------|--------|-----------|
| Unitários (Jest) | ✅ | 80% |
| E2E (Cypress) | ✅ | 6 cenários |
| API (Swagger) | ✅ | 100% |

### Executar Testes Específicos
```bash
# Apenas api.test.ts
npm test -- api.test.ts

# Apenas AuthContext
npm test -- AuthContext.test.tsx

# Apenas E2E auth
npx cypress run --spec cypress/e2e/auth.cy.js
```

### Ver Relatórios
```bash
# Cobertura HTML
open coverage/lcov-report/index.html

# Relatório Jest
open jest-stare/index.html

# Relatório HTML
open test-report.html
```

---

## 🚀 Deployment

### Deploy em Produção

#### Frontend (Expo)
```bash
npm run build:web
npm run build:ios
npm run build:android
```

#### Backend (Heroku)
```bash
git push heroku main
```

#### Configurações de Produção
```env
NODE_ENV=production
JWT_SECRET=chave_secreta_forte
STRIPE_SECRET_KEY=sk_live_...
...
```

---

## 🐛 Troubleshooting

### API não conecta
```bash
# Verificar se backend está rodando
lsof -i :3001

# Reiniciar backend
npm start
```

### Erro de testes
```bash
# Limpar cache
npm test -- --clearCache

# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

### Problemas de backup
```bash
# Verificar se sqlite3 está instalado
which sqlite3

# Ver logs de backup
node backup.js list
```

---

## 🤝 Contribuição

### Fluxo de Desenvolvimento
1. Criar branch: `git checkout -b feature/minha-funcionalidade`
2. Fazer commits: `git commit -m "Descrição clara"`
3. Push: `git push origin feature/minha-funcionalidade`
4. Pull Request com descrição detalhada

### Padrões de Código
- TypeScript para type safety
- ESLint para qualidade
- Prettier para formatação
- Testes para novas funcionalidades

### Checklist de PR
- [ ] Código testado
- [ ] Testes escritos
- [ ] Documentação atualizada
- [ ] Sem console.log em produção
- [ ] Sem secrets no código

---

## 📚 Recursos Adicionais

- [Swagger/OpenAPI](https://swagger.io/)
- [Jest Documentation](https://jestjs.io/)
- [Cypress Guide](https://docs.cypress.io/)
- [React Native Docs](https://reactnative.dev/)
- [Express.js Guide](https://expressjs.com/)

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Verificar [TROUBLESHOOTING](#troubleshooting)
2. Consultar [API_DOCUMENTATION.md](./backend/API_DOCUMENTATION.md)
3. Revisar [TESTING_GUIDE.md](./TESTING_GUIDE.md)
4. Abrir issue no GitHub

---

**Versão:** 2.0  
**Data:** 12 de Janeiro de 2026  
**Status:** ✅ Completo
