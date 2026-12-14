/**
 * Stands in for `@eywaria/eywaria-client`'s `browser/eywariaBrowserEnvironment`, the one module of that package whose body reads
 * `import.meta.env`: a bundler's syntax, which Jest's CommonJS runtime refuses to even parse. An Expo app reads its own environment
 * (`readExpoEywariaEnvironment`), so nothing in this template calls the real function; a suite that needs the whole package
 * (the accounts suites run the real client modules) maps this module away rather than mocking the package whole.
 */
module.exports = {
  readEywariaBrowserEnvironment() {
    throw new Error(
      'readEywariaBrowserEnvironment reads import.meta.env, which an Expo app does not have: use readExpoEywariaEnvironment.',
    );
  },
};
