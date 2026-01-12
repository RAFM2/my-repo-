const baseConfig = require('./package.json').jest;

module.exports = {
  ...baseConfig,

  collectCoverage: true,
  coverageDirectory: './coverage',
  coverageReporters: ['text', 'lcov', 'json', 'html'],

  // 🔽 mede cobertura destes ficheiros
  collectCoverageFrom: [
    'components/**/*.{ts,tsx}',
    'hooks/**/*.{ts,tsx}',
    'services/**/*.{ts,tsx}',
    'constants/**/*.{ts,tsx}',
    // opcional:
    // 'app/**/*.{ts,tsx}',
    '!**/__tests__/**',
    '!**/*.d.ts',
  ],

  reporters: [
    'default',
    [
      'jest-stare',
      {
        resultDir: './jest-stare',
        reportTitle: '📊 Relatório Completo - Projeto React Native',
        coverageLink: './coverage/lcov-report/index.html',
        coverageLinkRelative: true,
        reportSummary: true,
      },
    ],
    [
      'jest-html-reporter',
      {
        pageTitle: 'Relatório de Testes - Projeto React Native',
        outputPath: './test-report.html',
        includeFailureMsg: true,
        includeConsoleLog: true,
        includeSuiteFailure: true,
        includeTestSummary: true,
        includeCoverage: true,
        coverageDirectory: './coverage',
        dateFormat: 'dd/mm/yyyy HH:MM:ss',
      },
    ],
  ],

  // ✅ TODOS os mocks e aliases ficam aqui, fora do reporters
  moduleNameMapper: {
    '^expo-router$': '<rootDir>/__mocks__/expo-router.js',
    '^@react-navigation/native$': '<rootDir>/__mocks__/@react-navigation/native.js',
    '^@expo/vector-icons': '<rootDir>/__mocks__/@expo/vector-icons.js',
    '^@/(.*)$': '<rootDir>/$1',
  },

  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],

  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?@?react-native|expo(nent)?|@expo(nent)?/.*|react-navigation|@react-navigation/.*)',
  ],
};
