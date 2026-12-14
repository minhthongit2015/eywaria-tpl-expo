/// <reference types="jest" />
import { readExpoEywariaEnvironment } from '@eywaria-tpl-expo/client';

// The package is replaced whole, never loaded (its graph is `@eywaria/*` TypeScript this suite has no
// reason to compile). The stand-ins keep the contract this reader relies on: the fallback endpoint,
// and a check that throws naming the variable it was given.
const DEVELOPMENT_EYWARIA_SERVER_WEB_SOCKET_URL = 'ws://localhost:4000/ws';
jest.mock('@eywaria/eywaria-client', () => ({
  DEVELOPMENT_EYWARIA_SERVER_WEB_SOCKET_URL: 'ws://localhost:4000/ws',
  assertEywariaServerWebSocketUrl: (value: string, sourceName: string) => {
    if (!/^wss?:\/\//u.test(value)) throw new Error(`${sourceName} must be a whole WebSocket URL`);
    return value;
  },
}));

// This package compiles with Jest's types only, so the one Node global it touches is typed here.
declare const process: { readonly env: Record<string, string | undefined> };

/**
 * The values the web target dials with. Each read is a literal
 * `process.env.EXPO_PUBLIC_*`, which Expo's bundler replaces at build time; in
 * this suite they read the test process's environment, which each case sets.
 */
const NAMES = [
  'EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL',
  'EXPO_PUBLIC_EYWARIA_REQUIRE_MESSAGE_PROTECTION',
  'EXPO_PUBLIC_EYWARIA_TRANSPORT_MASTER_KEY_BASE64URL',
  'EXPO_PUBLIC_EYWARIA_TRANSPORT_KEY_ID',
] as const;

const saved = Object.fromEntries(NAMES.map((name) => [name, process.env[name]]));

afterEach(() => {
  for (const name of NAMES) {
    if (saved[name] === undefined) delete process.env[name];
    else process.env[name] = saved[name];
  }
});

describe('readExpoEywariaEnvironment', () => {
  it('dials the configured server', () => {
    process.env.EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL = 'ws://localhost:4005/ws';

    expect(readExpoEywariaEnvironment()).toMatchObject({
      development: true,
      eywariaServerWebSocketUrl: 'ws://localhost:4005/ws',
    });
  });

  it("falls back to this container's development server when none is configured", () => {
    delete process.env.EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL;

    expect(readExpoEywariaEnvironment().eywariaServerWebSocketUrl).toBe(
      DEVELOPMENT_EYWARIA_SERVER_WEB_SOCKET_URL,
    );
  });

  it('refuses an endpoint that is not a WebSocket URL, naming the variable', () => {
    process.env.EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL = 'http://localhost:4000';

    expect(() => readExpoEywariaEnvironment()).toThrow('EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL');
  });

  it('carries the message-protection values through', () => {
    process.env.EXPO_PUBLIC_EYWARIA_REQUIRE_MESSAGE_PROTECTION = 'true';
    process.env.EXPO_PUBLIC_EYWARIA_TRANSPORT_KEY_ID = 'key-1';

    expect(readExpoEywariaEnvironment()).toMatchObject({
      requireMessageProtection: 'true',
      transportKeyId: 'key-1',
    });
  });
});
