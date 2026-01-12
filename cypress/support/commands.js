/**
 * Comandos Cypress Customizados
 */

// Login customizado
Cypress.Commands.add('login', (email, password) => {
  cy.visit('/auth/login');
  cy.get('input[placeholder*="email"]').type(email);
  cy.get('input[placeholder*="password"]').type(password);
  cy.get('button').contains('Login').click();
  cy.url().should('not.include', '/auth/login');
});

// Logout customizado
Cypress.Commands.add('logout', () => {
  cy.get('button').contains('Menu').click();
  cy.contains('LogOut').click();
  cy.url().should('include', '/auth/login');
});

// Verificar notificação
Cypress.Commands.add('verifyNotification', (message) => {
  cy.contains(message, { timeout: 5000 }).should('be.visible');
});

// Preencher input por label
Cypress.Commands.add('fillInput', (label, value) => {
  cy.contains(label).parent().find('input').type(value);
});

// Clicar botão por texto
Cypress.Commands.add('clickButton', (text) => {
  cy.get('button').contains(text).click();
});

// Esperar elemento e clicar
Cypress.Commands.add('waitAndClick', (selector) => {
  cy.get(selector, { timeout: 10000 }).should('be.visible').click();
});
