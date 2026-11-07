// Runs unit (*.spec.ts) and e2e (*.e2e-spec.ts) tests. ESM mode needs --experimental-vm-modules (see package.json scripts).
export default {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '\.(e2e-)?spec\.ts$',
  transform: {
    '^.+\.ts$': ['ts-jest', { useESM: true, tsconfig: 'tsconfig.json' }],
  },
  extensionsToTreatAsEsm: ['.ts'],
  // tsconfig and sources use ".js" specifiers (NodeNext). Map them back to .ts for Jest.
  moduleNameMapper: { '^(\.{1,2}/.*)\.js$': '$1' },
  testEnvironment: 'node',
  collectCoverageFrom: ['src/**/*.ts'],
  coverageDirectory: '../../coverage/api',
  reporters: [
    'default',
    ['jest-junit', { outputDirectory: '../../reports/junit', outputName: 'api.xml' }],
  ],
};
