/**
 * TypeScript options the preset does not set. `@eywaria/*` packages ship TypeScript sources with
 * `declare` class fields (a type-only field over a base class's, as `LiteTableError.stage` is), and
 * the React Native preset strips TypeScript without `allowDeclareFields`, so the first such field
 * failed the web bundle ("The 'declare' modifier is only allowed when the 'allowDeclareFields'
 * option ... is enabled", measured 2026-11-23, Expo SDK 57). Stripping the types here first, with
 * the option on, leaves the preset plain JavaScript to transform. The tests are functions, as the
 * preset's own are: Metro also builds this config with no file name, where a RegExp test throws.
 */
const TYPESCRIPT_OPTIONS = { allowDeclareFields: true, allowNamespaces: true };

module.exports = function configureBabel(api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-worklets/plugin'],
    overrides: [
      {
        test: (fileName) => fileName?.endsWith('.ts') === true,
        plugins: [['@babel/plugin-transform-typescript', { ...TYPESCRIPT_OPTIONS, isTSX: false }]],
      },
      {
        test: (fileName) => fileName?.endsWith('.tsx') === true,
        plugins: [['@babel/plugin-transform-typescript', { ...TYPESCRIPT_OPTIONS, isTSX: true }]],
      },
    ],
  };
};
