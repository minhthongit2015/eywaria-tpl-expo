import {
  assertEywariaServerWebSocketUrl,
  DEVELOPMENT_EYWARIA_SERVER_WEB_SOCKET_URL,
  type BrowserClientEnvironment,
} from '@eywaria/eywaria-client';

/**
 * The type of the one global this file reads, declared here and only for this module.
 *
 * This package compiles with no Node or Expo types (`"types": []` in the base config), and a global
 * declaration would collide with the `process` an app or a test brings. A module-scoped `declare`
 * shadows nothing at run time: it emits no code, so the reads below still reach the real
 * `process.env`, or the value Expo inlined in its place.
 */
declare const process: { readonly env: Readonly<Record<string, string | undefined>> };

/**
 * The Eywaria values this app runs with, read the way Expo delivers them.
 *
 * ## Why these reads are literal
 *
 * Expo's bundler replaces the exact text `process.env.EXPO_PUBLIC_<NAME>` with the value from the
 * project's `.env` files at build time; a dynamic lookup (`process.env[name]`, a loop over names) is
 * left alone and reads `undefined` in the bundle, with no error anywhere to say so. So every read is
 * spelled out, as `readEywariaBrowserEnvironment` does with `import.meta.env` for a Vite bundle.
 *
 * ## Why the endpoint falls back in development only
 *
 * A development build that set no `EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL` dials this container's
 * local server (`DEVELOPMENT_EYWARIA_SERVER_WEB_SOCKET_URL`), the same fallback every browser
 * template has. A production build that set none gets none: on its web target the endpoint is then
 * derived from the page that served it, which is right when the Eywaria server serves the app.
 */
export function readExpoEywariaEnvironment(): BrowserClientEnvironment {
  const development = process.env.NODE_ENV !== 'production';
  const configured = process.env.EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL;
  return {
    development,
    eywariaServerWebSocketUrl: configured
      ? assertEywariaServerWebSocketUrl(configured, 'EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL')
      : development
        ? DEVELOPMENT_EYWARIA_SERVER_WEB_SOCKET_URL
        : undefined,
    requireMessageProtection: process.env.EXPO_PUBLIC_EYWARIA_REQUIRE_MESSAGE_PROTECTION,
    transportMasterKeyBase64Url: process.env.EXPO_PUBLIC_EYWARIA_TRANSPORT_MASTER_KEY_BASE64URL,
    transportKeyId: process.env.EXPO_PUBLIC_EYWARIA_TRANSPORT_KEY_ID,
  };
}
