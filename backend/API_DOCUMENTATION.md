# API PAWA - Documentação

## 🚀 Como Usar a Documentação Swagger

A documentação interativa da API está disponível em:
```
http://localhost:3001/api-docs
```

### Pré-requisitos

1. **Instalar Swagger UI Express:**
```bash
cd backend
npm install swagger-ui-express swagger-jsdoc
```

2. **Atualizar o server.js para incluir Swagger:**
```javascript
const { specs, swaggerUi } = require('./src/swagger');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
```

3. **Reiniciar o servidor:**
```bash
npm start
```

---

## 📚 Endpoints Documentados

### Autenticação
- `POST /api/auth/register` - Registar novo utilizador
- `POST /api/auth/login` - Fazer login
- `GET /api/me` - Obter dados do utilizador
- `PUT /api/me` - Atualizar perfil

### Eventos
- `GET /api/events` - Listar eventos
- `POST /api/events` - Criar evento (admin)
- `GET /api/events/{id}` - Detalhes evento
- `DELETE /api/events/{id}` - Eliminar evento (admin)

### Reservas
- `GET /api/reservations` - Listar reservas
- `POST /api/reservations` - Criar reserva
- `DELETE /api/reservations/{id}` - Cancelar reserva

### Pagamentos
- `GET /api/memberships/me` - Histórico pagamentos
- `POST /api/memberships/pay` - Registar pagamento
- `GET /api/memberships/pending` - Pagamentos pendentes (admin)
- `PUT /api/memberships/{id}/approve` - Aprovar pagamento (admin)
- `PUT /api/memberships/{id}/reject` - Rejeitar pagamento (admin)

### Mensagens
- `GET /api/messages` - Listar mensagens
- `POST /api/messages` - Enviar mensagem
- `GET /api/messages/unread` - Mensagens não lidas

### Utilizadores
- `GET /api/users` - Listar utilizadores (admin)
- `DELETE /api/users/{id}` - Eliminar utilizador (admin)

---

## 🔐 Autenticação

### Usando JWT Token

1. **Fazer login:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "password": "Senha123!"
  }'
```

2. **Copiar o token da resposta**

3. **Usar em requisições autenticadas:**
```bash
curl -X GET http://localhost:3001/api/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 📝 Exemplos de Uso

### Exemplo 1: Registar Utilizador
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "joao_silva",
    "email": "joao@example.com",
    "password": "Senha123!",
    "confirmPassword": "Senha123!"
  }'
```

### Exemplo 2: Criar Evento (Admin)
```bash
curl -X POST http://localhost:3001/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_ADMIN" \
  -d '{
    "title": "Conferência PAWA 2026",
    "description": "Grande conferência anual",
    "date": "2026-03-15T14:00:00Z",
    "image_url": "https://example.com/image.jpg",
    "isPaid": true,
    "price": 25.00
  }'
```

### Exemplo 3: Fazer Reserva
```bash
curl -X POST http://localhost:3001/api/reservations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer USER_TOKEN" \
  -d '{
    "event_id": 1
  }'
```

### Exemplo 4: Registar Pagamento de Cotas
```bash
curl -X POST http://localhost:3001/api/memberships/pay \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer USER_TOKEN" \
  -d '{
    "amount": 36.00,
    "months": [1, 2, 3],
    "transaction_ref": "REF-2026-001234"
  }'
```

---

## ✅ Códigos de Resposta HTTP

| Código | Significado |
|--------|------------|
| 200 | ✅ Sucesso |
| 201 | ✅ Criado com sucesso |
| 400 | ❌ Requisição inválida |
| 401 | 🔒 Não autenticado |
| 403 | 🚫 Sem permissão |
| 404 | ❓ Não encontrado |
| 500 | ⚠️ Erro no servidor |

---

## 🛠️ Troubleshooting

### Swagger não aparece?
1. Verificar se `swagger-ui-express` e `swagger-jsdoc` estão instalados
2. Reiniciar o servidor: `npm start`
3. Limpar cache do browser e recarregar página

### Token expirado?
- Fazer novo login para obter novo token

### Erro "Sem permissão"?
- Verificar se o utilizador tem role "admin"
- Incluir o token correto no header Authorization

---

## 📖 Referências

- [Swagger UI Documentation](https://swagger.io/tools/swagger-ui/)
- [OpenAPI Specification](https://spec.openapis.org/oas/v3.0.0)
- [JWT (JSON Web Token)](https://jwt.io/)

---

**Última atualização:** 12 de Janeiro de 2026
