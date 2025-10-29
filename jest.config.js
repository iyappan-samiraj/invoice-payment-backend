// Remove the dotenv require/config from here if it was present
// const path = require('path');
// require('dotenv').config({ path: path.resolve(process.cwd(), '.env.test') });

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/?(*.)+(spec|test).[jt]s?(x)'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts', // Exclude main entry point if not directly tested
    '!src/config/database.ts', // Exclude config files if not directly tested
    '!src/config/dbSetup.ts', // Exclude setup files if not directly tested
    '!src/interfaces/api/server.ts', // Exclude server setup if not directly tested
  ],
  // Add the setup file
  setupFiles: ['<rootDir>/tests/setup.ts']
};