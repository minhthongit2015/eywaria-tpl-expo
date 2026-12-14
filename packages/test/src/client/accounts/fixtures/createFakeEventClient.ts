import {
  ClientAuthenticationStatus,
  type ClientAuthenticationState,
} from '@eywaria/authentication-rpc';
import { ClientServerModuleName, type AnyEywariaClient } from '@eywaria/eywaria-client';
import type { FakeEventClient } from './FakeEventClient';

export function createFakeEventClient(): FakeEventClient {
  const listeners = new Map<string, Set<(event: unknown) => void>>();
  const setOf = (type: string): Set<(event: unknown) => void> => {
    let set = listeners.get(type);
    if (!set) {
      set = new Set();
      listeners.set(type, set);
    }
    return set;
  };
  let state = { status: ClientAuthenticationStatus.ANONYMOUS } as ClientAuthenticationState;
  const refreshAuthenticationState = jest.fn(async () => state);
  const registerInstance = jest.fn(async () => undefined);
  const raw = {
    get authenticationState() {
      return state;
    },
    on: (type: string, listener: (event: unknown) => void) => {
      setOf(type).add(listener);
    },
    off: (type: string, listener: (event: unknown) => void) => {
      setOf(type).delete(listener);
    },
    refreshAuthenticationState,
    getAuthenticatedServices: () => ({
      [ClientServerModuleName.EywariaService]: { registerInstance },
    }),
  };
  return {
    client: raw as unknown as AnyEywariaClient,
    setState: (next) => {
      state = next;
    },
    emit: (type, event) => {
      for (const listener of [...setOf(type)]) listener(event);
    },
    listenerCount: (type) => setOf(type).size,
    refreshAuthenticationState,
    registerInstance,
  };
}
