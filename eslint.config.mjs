import { defineConfig } from 'eslint/config';
import expoConfig from 'eslint-config-expo/flat.js';
import prettier from 'eslint-config-prettier';

export default defineConfig([
  expoConfig,
  prettier,
  {
    // eslint-config-expo sets settings.react.version to 'detect', which makes
    // eslint-plugin-react@7.37.5 call the removed context.getFilename() API
    // under ESLint 10 and crash. Pinning an explicit version skips detection.
    settings: { react: { version: '19.2.7' } },
  },
  // Bare patterns (e.g. 'dist/') only match at the config file's own
  // directory; '**/' prefixes are needed so packages/*/dist, packages/*/
  // node_modules, etc. are ignored too now that this config is shared
  // across the whole pnpm workspace from the root.
  { ignores: ['**/dist/', '**/node_modules/', '**/.expo/', 'packages/app/src/account/kit/'] },
]);
