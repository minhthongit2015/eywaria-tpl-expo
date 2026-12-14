import {
  ClientAuthenticationStatus,
  type ClientAuthenticatedSession,
} from '@eywaria/authentication-rpc';
import {
  ClientServerModuleName,
  SESSION_RESUMPTION_CONTRACT,
  type AnyEywariaClient,
} from '@eywaria/eywaria-client';
import type { NativeClientSnapshot } from '@eywaria-tpl-expo/client';
import type { FakeAccountClient } from './FakeAccountClient';
import { createFakeShellServer } from './createFakeShellServer';

/**
 * A client of one slot with everything the controller and the saved sign-in ask of it: a session the test scripts, a sign-out, the
 * account profile, a connection, the public `SessionResumption` service, `AccountSelfService.issueSessionResumption`, and a sign-in
 * transaction whose redemption of a ticket (or password) opens the slot's session exactly as a real sign-in does.
 * Every call is a `jest.fn` answering as a healthy server unless the test says otherwise.
 */
export function createFakeAccountClient(slot: string): FakeAccountClient {
  const server = createFakeShellServer(slot);
  const listeners = new Set<() => void>();
  let snapshot: NativeClientSnapshot = Object.freeze({
    session: null,
    sessionKnown: false,
    connectionLost: false,
    clientError: false,
  });
  const patch = (change: Partial<NativeClientSnapshot>): void => {
    const next = { ...snapshot, ...change };
    if (
      next.session === snapshot.session &&
      next.sessionKnown === snapshot.sessionKnown &&
      next.connectionLost === snapshot.connectionLost &&
      next.clientError === snapshot.clientError
    ) {
      return;
    }
    snapshot = Object.freeze(next);
    for (const listener of [...listeners]) listener();
  };
  const answer: FakeAccountClient['answer'] = (next) => {
    const kept = snapshot.session;
    const unchanged = next === null ? kept === null : kept?.subject.id === next.subjectId;
    patch({
      session: unchanged
        ? kept
        : next === null
          ? null
          : ({ subject: { id: next.subjectId } } as unknown as ClientAuthenticatedSession),
      sessionKnown: true,
    });
  };

  const signOut = jest.fn(async () => {
    answer(null);
  });
  const checkSession = jest.fn(async () => undefined);
  let profile: { displayName: string; email?: string } | null = null;
  const getProfile = jest.fn(async () => {
    if (!profile) throw new Error('refused');
    return profile;
  });

  let pendingDevice: string | undefined;
  const raw = {
    authenticationState: { status: ClientAuthenticationStatus.ANONYMOUS },
    signOut,
    ensureConnected: async () => undefined,
    refreshAuthenticationState: async () => ({ status: ClientAuthenticationStatus.ANONYMOUS }),
    publicServices: {
      [ClientServerModuleName.SessionResumption]: {
        exchange: server.exchange,
        revoke: server.revoke,
      },
    },
    getAuthenticatedServices: () => {
      if (!snapshot.session) throw new Error('AUTHENTICATION_REQUIRED');
      return {
        [ClientServerModuleName.AccountSelfService]: {
          getProfile,
          issueSessionResumption: server.issue,
        },
      };
    },
    beginAuthentication: async (request: { client: { deviceId?: string } }) => {
      server.signInDevices.push(request.client.deviceId);
      pendingDevice = request.client.deviceId;
      return {
        status: ClientAuthenticationStatus.INTERACTION_REQUIRED,
        transaction: {
          id: `tx-${slot}`,
          interactions: [
            { id: 'i-0', methodId: SESSION_RESUMPTION_CONTRACT.TICKET_METHOD_ID },
            { id: 'i-1', methodId: 'password' },
          ],
        },
      };
    },
    continueAuthentication: async (
      request: { interactionId: string } & Record<string, unknown>,
    ) => {
      const password = request.interactionId === 'i-1';
      if (!password) server.redeemed.push(request);
      const subjectId = password ? server.signsInAs : server.resumesAs;
      server.sessionDevice = pendingDevice;
      answer({ subjectId });
      return {
        status: ClientAuthenticationStatus.AUTHENTICATED,
        session: { subject: { id: subjectId } },
      };
    },
  };

  return {
    slot,
    client: raw as unknown as AnyEywariaClient,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    snapshot: () => snapshot,
    checkSession,
    answer,
    setConnectionLost: (lost) => patch({ connectionLost: lost, clientError: lost }),
    signOut,
    setProfile: (next) => {
      profile = next;
    },
    getProfile,
    server,
  };
}
