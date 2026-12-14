/// <reference types="jest" />
import { createNativeClientHost } from '@eywaria-tpl-expo/client';
import type { AnyEywariaEntityDefinition } from '@eywaria/eywaria-core';

const DEFINITION = { id: 'example-app' } as unknown as AnyEywariaEntityDefinition;
const ENVIRONMENT = { development: true, eywariaServerWebSocketUrl: 'ws://localhost:4000/ws' };

/**
 * The host over the real client modules: which clients it keeps, and what a build without an endpoint is told. No socket is dialled -
 * a client connects only when asked to, and nothing here asks.
 */
describe('createNativeClientHost', () => {
  describe('on a device', () => {
    it('is refused, naming the variable to set, when no server endpoint is configured', async () => {
      await expect(
        createNativeClientHost({
          definition: DEFINITION,
          environment: { development: true },
          onBrowserPage: false,
        }),
      ).rejects.toThrow('EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL');
    });

    it('is refused for an empty endpoint as well', async () => {
      await expect(
        createNativeClientHost({
          definition: DEFINITION,
          environment: { development: true, eywariaServerWebSocketUrl: '' },
          onBrowserPage: false,
        }),
      ).rejects.toThrow('EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL');
    });
  });

  describe('clients', () => {
    async function openHost() {
      return createNativeClientHost({
        definition: DEFINITION,
        environment: ENVIRONMENT,
        onBrowserPage: false,
      });
    }

    it('keeps one client per slot: the same object for the same slot, another for another', async () => {
      const host = await openHost();
      try {
        const one = host.open('one');
        expect(host.open('one')).toBe(one);
        expect(host.open('two')).not.toBe(one);
      } finally {
        await host.dispose();
      }
    });

    it('starts a slot signed-out-unknown: nothing is known until the server answers', async () => {
      const host = await openHost();
      try {
        expect(host.open('one').snapshot()).toEqual({
          session: null,
          sessionKnown: false,
          connectionLost: false,
          clientError: false,
        });
      } finally {
        await host.dispose();
      }
    });

    it('closes one slot on dispose(slot) and opens a new client for it afterwards', async () => {
      const host = await openHost();
      try {
        const one = host.open('one');
        const two = host.open('two');
        await host.dispose('one');
        expect(host.open('two')).toBe(two);
        expect(host.open('one')).not.toBe(one);
      } finally {
        await host.dispose();
      }
    });

    it('closes every slot on dispose() and opens new clients afterwards', async () => {
      const host = await openHost();
      const one = host.open('one');
      const two = host.open('two');
      await host.dispose();
      expect(host.open('one')).not.toBe(one);
      expect(host.open('two')).not.toBe(two);
      await host.dispose();
    });

    it('does nothing for a slot it never opened', async () => {
      const host = await openHost();
      try {
        await expect(host.dispose('never-opened')).resolves.toBeUndefined();
      } finally {
        await host.dispose();
      }
    });
  });

  describe('on a browser page', () => {
    it('needs no configured endpoint: the page it is served from names it', async () => {
      const host = await createNativeClientHost({
        definition: DEFINITION,
        environment: { development: true, eywariaServerWebSocketUrl: 'ws://localhost:4000/ws' },
        onBrowserPage: true,
      });
      try {
        expect(host.open('one')).toBe(host.open('one'));
      } finally {
        await host.dispose();
      }
    });
  });
});
