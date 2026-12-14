const expoPreset = require('jest-expo/jest-preset');

/**
 * Dependencies that publish ESM only. The preset's ignore pattern is an
 * allowlist, so anything absent from it reaches the runtime untransformed and
 * the suite dies on an `export` keyword inside node_modules.
 */
const ESM_ONLY_DEPENDENCIES = ['lodash-es', 'uuid'];

const BABEL_CONFIG = require.resolve('./babel.jest.config.js');

/**
 * The preset's own transforms with the app's Babel config (`babel.jest.config.js`) in place of the one Babel
 * would find: none, from this package, which left TypeScript's `declare` class fields in `@eywaria/*` sources
 * unparsable.
 */
function withAppBabelConfig(transform) {
  return Object.fromEntries(
    Object.entries(transform ?? {}).map(([pattern, entry]) => {
      const [name, options = {}] = Array.isArray(entry) ? entry : [entry];
      return [
        pattern,
        String(name).includes('babel-jest')
          ? [name, { ...options, configFile: BABEL_CONFIG }]
          : entry,
      ];
    }),
  );
}

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  transform: withAppBabelConfig(expoPreset.transform),
  setupFiles: ['<rootDir>/jest.setup.js'],
  resolver: '<rootDir>/jest.resolver.js',
  // The one module of the shared client whose body is bundler syntax (`import.meta.env`); see the stub.
  moduleNameMapper: {
    '^\\./eywariaBrowserEnvironment\\.js$': '<rootDir>/jest.stubs/eywariaBrowserEnvironment.js',
  },
  transformIgnorePatterns: expoPreset.transformIgnorePatterns.map((pattern) =>
    pattern.replace('(?!(', `(?!(${ESM_ONLY_DEPENDENCIES.join('|')}|`),
  ),
};
