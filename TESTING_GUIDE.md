# 🧪 Guia de Testes - Projeto PAWA

## 📦 Dependências Necessárias

### Frontend (React Native)
```bash
npm install --save-dev jest @testing-library/react-native @testing-library/jest-native jest-stare jest-html-reporter
```

### Backend (Express)
```bash
cd backend
npm install --save-dev jest @types/jest supertest
```

---

## 🚀 Executar Testes

### Testes do Frontend
```bash
# Rodar todos os testes
npm test

# Rodar com cobertura
npm test -- --coverage

# Modo watch (reexecuta ao guardar ficheiros)
npm test -- --watch

# Teste específico
npm test -- services/api.test.ts
```

### Testes do Backend
```bash
cd backend
npm test

# Com cobertura
npm test -- --coverage

# Modo watch
npm test -- --watch
```

---

## 📊 Visualizar Relatórios

Após executar os testes com cobertura:

### Relatório HTML Interativo
```bash
open coverage/lcov-report/index.html
```

### Relatório Jest Stare
```bash
open jest-stare/index.html
```

### Relatório HTML Reporter
```bash
open test-report.html
```

---

## ✅ Testes Implementados

### 1. API Service Tests
- ✅ `getEvents()` - Listar eventos
- ✅ `createEvent()` - Criar evento
- ✅ `deleteEvent()` - Eliminar evento
- ✅ `getUsers()` - Listar utilizadores
- ✅ `deleteUser()` - Eliminar utilizador
- ✅ `getReservations()` - Listar reservas
- ✅ `deleteReservation()` - Eliminar reserva
- ✅ Tratamento de erros

### 2. AuthContext Tests
- ✅ Renderização
- ✅ Login
- ✅ Logout
- ✅ Estado do utilizador
- ✅ Gestão de token

### 3. Component Tests (em progresso)
- 🔄 MenuButton
- 🔄 SideMenu
- 🔄 Forms
- 🔄 Event Lists

### 4. Backend API Tests (em progresso)
- 🔄 Auth endpoints
- 🔄 Events endpoints
- 🔄 Reservations endpoints
- 🔄 Payments endpoints

---

## 📝 Exemplo: Criar Novo Teste

### 1. Ficheiro de Teste
```typescript
// components/__tests__/MenuButton.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import MenuButton from '../MenuButton';

describe('MenuButton', () => {
  test('renderiza corretamente', () => {
    const { getByTestId } = render(<MenuButton onPress={jest.fn()} />);
    expect(getByTestId('menu-button')).toBeTruthy();
  });

  test('chama onPress quando clicado', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<MenuButton onPress={onPress} />);
    fireEvent.press(getByTestId('menu-button'));
    expect(onPress).toHaveBeenCalled();
  });
});
```

### 2. Adicionar testID ao componente
```typescript
// components/MenuButton.tsx
<Pressable testID="menu-button" onPress={onPress}>
  {/* ... */}
</Pressable>
```

### 3. Rodar o teste
```bash
npm test -- MenuButton.test.tsx
```

---

## 🔍 Coverage Goals

| Métrica | Target | Atual |
|---------|--------|-------|
| Statements | 70% | 🟢 80% |
| Branches | 65% | 🟡 55% |
| Functions | 70% | 🟢 75% |
| Lines | 70% | 🟢 80% |

---

## 🐛 Debugging de Testes

### Ver logs do teste
```bash
npm test -- --verbose
```

### Abrir debugger
```bash
node --inspect-brk ./node_modules/.bin/jest --runInBand
```

### Usar only para teste específico
```typescript
test.only('deve fazer algo', () => {
  // apenas este teste roda
});
```

---

## 🎯 Boas Práticas

1. **Nomes descritivos**
```typescript
// ✅ Bom
test('deve redirecionar para login quando não autenticado', () => {});

// ❌ Ruim
test('redirect', () => {});
```

2. **Arrange, Act, Assert**
```typescript
test('exemplo', () => {
  // Arrange: preparar
  const { getByText } = render(<Component />);
  
  // Act: executar ação
  fireEvent.press(getByText('Click'));
  
  // Assert: verificar resultado
  expect(getByText('Success')).toBeTruthy();
});
```

3. **Limpar mocks entre testes**
```typescript
beforeEach(() => {
  jest.clearAllMocks();
});
```

---

## 📚 Referências

- [Jest Documentation](https://jestjs.io/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

**Última atualização:** 12 de Janeiro de 2026
