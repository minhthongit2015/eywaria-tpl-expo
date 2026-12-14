import { AccountSelfServiceErrorCode } from '@eywaria/eywaria-client';
import { APP } from './APP';
import { TENANT } from './TENANT';
import type { FakeShellServer } from './FakeShellServer';

/** A healthy server for one slot: exchange rotates, revoke succeeds, issue grants a credential for the device it is asked for. */
export function createFakeShellServer(slot: string): FakeShellServer {
  const server: FakeShellServer = {
    exchange: jest.fn(async () => ({
      schemaVersion: 1,
      credential: `rsm1.${slot}.next`,
      ticket: `ticket-${slot}`,
      ticketExpiresAt: 1,
      idleExpiresAt: 2,
      absoluteExpiresAt: 3,
      tenant: TENANT,
    })),
    revoke: jest.fn(async () => undefined),
    issue: jest.fn(async (request: { deviceId: string }) => {
      if (server.enforcesSessionDevice && server.sessionDevice !== request.deviceId) {
        throw Object.assign(new Error('refused'), {
          code: AccountSelfServiceErrorCode.SESSION_RESUMPTION_UNAVAILABLE,
          retryable: false,
        });
      }
      return {
        schemaVersion: 1,
        credential: `rsm1.${slot}.issued`,
        clientId: APP,
        deviceId: request.deviceId,
        idleExpiresAt: 2,
        absoluteExpiresAt: 3,
      };
    }),
    redeemed: [],
    resumesAs: 'resumed',
    signsInAs: 'ann',
    signInDevices: [],
    enforcesSessionDevice: false,
    sessionDevice: undefined,
  };
  return server;
}
