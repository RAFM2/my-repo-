/**
 * Testes E2E - Autenticação
 * Testa fluxo de login, registo e logout
 */

describe('Autenticação', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve renderizar página de login', () => {
    cy.visit('/auth/login');
    cy.get('input[placeholder*="email"]').should('be.visible');
    cy.get('input[placeholder*="password"]').should('be.visible');
    cy.get('button').contains('Login').should('be.visible');
  });

  it('Deve registar novo utilizador', () => {
    cy.visit('/auth/registar');
    
    // Preencher formulário
    cy.get('input[placeholder*="username"]').type('testuser');
    cy.get('input[placeholder*="email"]').type('test@example.com');
    cy.get('input[placeholder*="password"]').first().type('TestPassword123!');
    cy.get('input[placeholder*="confirm"]').type('TestPassword123!');
    
    // Submeter formulário
    cy.get('button').contains('Registar').click();
    
    // Verificar redirecionamento
    cy.url().should('include', '/');
  });

  it('Deve fazer login com credenciais válidas', () => {
    cy.visit('/auth/login');
    
    // Preencher credenciais
    cy.get('input[placeholder*="email"]').type('joao@example.com');
    cy.get('input[placeholder*="password"]').type('Password123!');
    
    // Submeter
    cy.get('button').contains('Login').click();
    
    // Verificar redirecionamento para home
    cy.url().should('include', '/');
    cy.get('button').contains('Menu').should('be.visible');
  });

  it('Deve exibir erro com credenciais inválidas', () => {
    cy.visit('/auth/login');
    
    cy.get('input[placeholder*="email"]').type('wrong@example.com');
    cy.get('input[placeholder*="password"]').type('wrongpassword');
    cy.get('button').contains('Login').click();
    
    // Verificar mensagem de erro
    cy.contains('Credenciais inválidas').should('be.visible');
  });

  it('Deve fazer logout', () => {
    // Login primeiro
    cy.visit('/auth/login');
    cy.get('input[placeholder*="email"]').type('joao@example.com');
    cy.get('input[placeholder*="password"]').type('Password123!');
    cy.get('button').contains('Login').click();
    
    cy.url().should('include', '/');
    
    // Abrir menu e logout
    cy.get('button').contains('Menu').click();
    cy.contains('LogOut').click();
    
    // Verificar redirecionamento para login
    cy.url().should('include', '/auth/login');
  });
});
