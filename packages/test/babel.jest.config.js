const configureAppBabel = require('../app/babel.config.js');

/**
 * The Babel config the tests transform with: the app's own (see its comment: `@eywaria/*` sources carry
 * `declare` class fields, which the stock preset refuses without `allowDeclareFields`), without the worklets
 * plugin, which compiles code for a device's UI runtime and has nothing to do under Jest. Jest runs from this
 * package, where Babel finds no root config, so without this file the app's option never reached a test and
 * every suite that loaded the Eywaria client died on its first `declare` field.
 */
module.exports = function configureJestBabel(api) {
  return { ...configureAppBabel(api), plugins: [] };
};
