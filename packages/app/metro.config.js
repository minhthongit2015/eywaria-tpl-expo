// @ts-check
// Monorepo Metro config for this app's pnpm workspace, and for the container it is scaffolded into.
const { getDefaultConfig } = require('expo/metro-config');
const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
// packages/app -> packages -> <workspace root>
const workspaceRoot = path.resolve(projectRoot, '../..');

/**
 * The pnpm workspace this project is a member of, if any: the nearest directory above it that
 * holds a `pnpm-workspace.yaml`. A project scaffolded into the Pandora container is one, and its
 * `@eywaria/*` dependencies are that container's sources (`workspace:*`), outside this project.
 */
function enclosingWorkspaceRoot(start) {
  for (let dir = path.dirname(start); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) return dir;
  }
  return undefined;
}

const containerRoot = enclosingWorkspaceRoot(workspaceRoot);
const config = getDefaultConfig(projectRoot);

// Metro bundles only files under its watch folders. Expo's default watches `projectRoot` alone, so
// the sibling packages need the workspace root, and the `@eywaria/*` sources (and the packages they
// depend on) need the enclosing container when there is one.
config.watchFolders = [workspaceRoot, ...(containerRoot ? [containerRoot] : [])];

// With pnpm + node-linker=hoisted (see root .npmrc), installed packages end up in the workspace
// root's node_modules rather than this package's own; in the container, in the container's.
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
  ...(containerRoot ? [path.join(containerRoot, 'node_modules')] : []),
];

// The container's asset library and every repository's git data are never source.
config.resolver.blockList = [/[\\/]libraries[\\/]assets[\\/].*/, /[\\/]\.git[\\/].*/];

/**
 * The same fields, with `module` moved in front of `main` and every other field left where it was.
 * A platform that does not resolve `module` at all (the native ones) is left as it is: nothing was
 * measured there.
 */
function moduleBeforeMain(mainFields) {
  if (!mainFields.includes('module')) return mainFields;
  const fields = mainFields.filter((field) => field !== 'module');
  const main = fields.indexOf('main');
  fields.splice(main < 0 ? fields.length : main, 0, 'module');
  return fields;
}

/**
 * `@eywaria/*` packages ship TypeScript sources whose relative imports name the emitted file
 * (`./developmentServerEndpoint.js` for `developmentServerEndpoint.ts`), as Node's ESM resolution
 * requires. Metro resolves a specifier as written, so each of those failed with "Unable to resolve
 * module ./….js" and no web bundle could be built (measured 2026-11-23, Expo SDK 57). A relative
 * `.js` specifier that names no file is retried without its extension, which Metro then resolves
 * to the `.ts` or `.tsx` source; a real `.js` file still wins.
 *
 * A package's `module` entry is also preferred to its `main` wherever the platform resolves both.
 * The static render's Node bundle resolves with `["main", "module"]`, and a UMD `main` hides its
 * requires inside a factory Metro cannot follow: `jsonc-parser` (reached through
 * `@eywaria-libs/common-utils`) failed the export with "Requiring unknown module ./impl/format".
 * Its `module` entry is plain ESM.
 *
 * Node's `crypto` is an empty module on a native platform, which has none. Metro resolves every `require` it
 * sees, and `random-js` (reached through `@eywaria-libs/common-utils`) names `require("crypto")` inside its
 * Node-only engine, which nothing here selects: the Android release bundle failed with "Unable to resolve module
 * crypto" (measured 2026-12-14, eywaria-tpl-expo run 49284482621).
 */
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'crypto' && platform !== 'web') return { type: 'empty' };
  const resolving = { ...context, mainFields: moduleBeforeMain(context.mainFields) };
  try {
    return context.resolveRequest(resolving, moduleName, platform);
  } catch (error) {
    if (!/^\.{1,2}\/.*\.js$/.test(moduleName)) throw error;
    return context.resolveRequest(resolving, moduleName.slice(0, -'.js'.length), platform);
  }
};

module.exports = config;
