import type { NativeClientSnapshot } from '../client';
import type { NativeSessionPhase } from './NativeSessionPhase';

/**
 * The phase table, for one client and whether a saved sign-in is still to be tried for its account.
 *
 * Signed in means a session is present - authenticated, being refreshed or asked to step up - not "authenticated
 * right now": a refresh runs on every reconnect, and a gate on the narrower reading unmounts the whole app for its
 * round trip. "Signed out" is held back as `checking` while a saved sign-in is pending, because the server's "no
 * session" is then not its last word. With no answer yet, a connection that failed (or a check that failed over a
 * live one) will not answer by waiting and is `unreachable`; anything else is still on its way.
 */
export function nativeSessionPhaseOf(
  active: NativeClientSnapshot,
  resumptionPending: boolean,
): NativeSessionPhase {
  if (active.session) return 'signed-in';
  if (active.sessionKnown) return resumptionPending ? 'checking' : 'signed-out';
  return active.connectionLost || active.clientError ? 'unreachable' : 'checking';
}
