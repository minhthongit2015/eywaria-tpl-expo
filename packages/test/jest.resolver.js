const expoResolver = require('jest-expo/jest-preset').resolver;

/**
 * The eywaria packages publish TypeScript source through an export map whose
 * only runtime condition is `import`, which Jest never asks for - so every deep
 * subpath (`@eywaria/eywaria-core/communication/api`) is unresolvable under the
 * stock resolver.
 *
 * The condition is added for those scopes alone rather than through
 * `customExportConditions`: asking for `import` globally makes ordinary CJS
 * dependencies hand Jest their ESM build, and the run dies on `import` syntax
 * inside node_modules instead.
 */
const SOURCE_ONLY_SCOPES = ['@eywaria/', '@eywaria-libs/'];

// Delegated to rather than replaced: the preset's resolver is what knows about
// platform extensions (`.native.ts`, `.ios.ts`), and dropping it would quietly
// change which file every React Native import resolves to.
const delegate = expoResolver ? require(expoResolver) : null;

function resolveWith(request, options) {
  return delegate ? delegate(request, options) : options.defaultResolver(request, options);
}

module.exports = function resolve(request, options) {
  const needsImportCondition = SOURCE_ONLY_SCOPES.some((scope) => request.startsWith(scope));
  const resolveOptions = needsImportCondition
    ? { ...options, conditions: [...(options.conditions ?? []), 'import'] }
    : options;

  try {
    return resolveWith(request, resolveOptions);
  } catch (error) {
    // Those same packages import each other with the ESM-mandated `.js`
    // extension while shipping only `.ts` on disk. Bundlers rewrite it; Jest
    // takes the specifier literally, so the extension is retried once here and
    // the original failure is rethrown if the source file does not exist either.
    if (request.startsWith('.') && /[.]js$/.test(request)) {
      return resolveWith(request.replace(/[.]js$/, '.ts'), resolveOptions);
    }
    throw error;
  }
};
