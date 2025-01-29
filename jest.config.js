module.exports = {
  roots: ['.'],
  preset: 'ts-jest',
  testEnvironment: 'node',
  modulePathIgnorePatterns: ['dist'],
  testTimeout: 20000,
  moduleNameMapper: {
    '@src/(.*)': '<rootDir>/src/$1',
    '@common/(.*)': '<rootDir>/src/modules/common/$1',
    '@modules/(.*)': '<rootDir>/src/modules/$1',
  },
  testRegex: ['.*\\.spec\\.ts$', '.*\\.e2e-spec\\.ts$'], // Include E2E test files
};
