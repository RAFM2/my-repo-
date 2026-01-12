/**
 * Testes E2E - Eventos
 * Testa fluxo de listagem, visualização e criação de eventos
 */

describe('Eventos', () => {
  beforeEach(() => {
    // Login antes de cada teste
    cy.login('joao@example.com', 'Password123!');
    cy.visit('/eventos/listaeventos');
  });

  it('Deve listar eventos', () => {
    cy.get('[testID="event-list"]').should('be.visible');
    cy.get('[testID="event-item"]').should('have.length.greaterThan', 0);
  });

  it('Deve visualizar detalhes de evento', () => {
    cy.get('[testID="event-item"]').first().click();
    cy.url().should('include', '/eventos/');
    cy.get('h1, [variant="headlineMedium"]').should('be.visible');
    cy.get('button').contains('Reservar').should('be.visible');
  });

  it('Deve fazer reserva em evento gratuito', () => {
    cy.get('[testID="event-item"]').first().click();
    cy.get('button').contains('Reservar').click();
    cy.contains('Reserva confirmada').should('be.visible');
  });

  it('Deve criar evento (admin)', () => {
    // Login como admin
    cy.login('admin@example.com', 'AdminPass123!');
    cy.visit('/admin/events');
    
    cy.get('button').contains('Novo').click();
    cy.get('input[placeholder*="Título"]').type('Novo Evento');
    cy.get('input[placeholder*="Descrição"]').type('Descrição do evento');
    cy.get('button').contains('Criar').click();
    
    cy.contains('Novo Evento').should('be.visible');
  });

  it('Deve eliminar evento (admin)', () => {
    cy.login('admin@example.com', 'AdminPass123!');
    cy.visit('/admin/events');
    
    cy.get('button').contains('Apagar').first().click();
    cy.contains('Evento eliminado').should('be.visible');
  });
});
