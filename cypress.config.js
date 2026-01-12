/**
 * Testes E2E com Cypress
 * Configuração e testes da aplicação PAWA
 */

module.exports = {
  e2e: {
    baseUrl: 'http://localhost:8081',
    viewportWidth: 375,
    viewportHeight: 812,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    setupNodeEvents(on, config) {
      // Plugins Cypress aqui
    },
  },
  component: {
    devServer: {
      framework: 'react',
      bundler: 'webpack',
    },
  },
  video: true,
  videoCompression: 32,
  screenshotOnRunFailure: true,
  retries: 1,
};
