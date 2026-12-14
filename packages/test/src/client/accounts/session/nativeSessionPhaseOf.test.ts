/// <reference types="jest" />
import type { ClientAuthenticatedSession } from '@eywaria/authentication-rpc';
import {
  nativeSessionPhaseOf,
  type NativeClientSnapshot,
  type NativeSessionPhase,
} from '@eywaria-tpl-expo/client';

const SESSION = { subject: { id: 'ann' } } as unknown as ClientAuthenticatedSession;

function clientOf(change: Partial<NativeClientSnapshot>): NativeClientSnapshot {
  return {
    session: null,
    sessionKnown: false,
    connectionLost: false,
    clientError: false,
    ...change,
  };
}

/** The gate's phase table: what the app shows for every combination of what the client knows. */
describe('nativeSessionPhaseOf', () => {
  const rows: [string, Partial<NativeClientSnapshot>, boolean, NativeSessionPhase][] = [
    ['a session is present', { session: SESSION, sessionKnown: true }, false, 'signed-in'],
    [
      'a session is present while a resume is pending',
      { session: SESSION, sessionKnown: true },
      true,
      'signed-in',
    ],
    [
      'a session is present though the connection was lost',
      { session: SESSION, sessionKnown: true, connectionLost: true },
      false,
      'signed-in',
    ],
    [
      'a session is present but the answer is not marked known',
      { session: SESSION },
      false,
      'signed-in',
    ],
    ['the session is known to be absent', { sessionKnown: true }, false, 'signed-out'],
    [
      'the session is absent and a saved sign-in is still to be tried',
      { sessionKnown: true },
      true,
      'checking',
    ],
    [
      'absent, known, connection lost afterwards',
      { sessionKnown: true, connectionLost: true },
      false,
      'signed-out',
    ],
    ['nothing is known yet', {}, false, 'checking'],
    ['nothing is known and a resume is pending', {}, true, 'checking'],
    ['nothing is known and the connection failed', { connectionLost: true }, false, 'unreachable'],
    [
      'nothing is known and a check failed over a live connection',
      { clientError: true },
      false,
      'unreachable',
    ],
    [
      'nothing is known, a resume is pending and the connection failed',
      { connectionLost: true },
      true,
      'unreachable',
    ],
  ];

  for (const [when, change, pending, phase] of rows) {
    it(`is ${phase} when ${when}`, () => {
      expect(nativeSessionPhaseOf(clientOf(change), pending)).toBe(phase);
    });
  }
});
