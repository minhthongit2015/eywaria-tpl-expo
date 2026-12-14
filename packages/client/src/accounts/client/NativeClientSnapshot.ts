import type { ClientAuthenticatedSession } from '@eywaria/authentication-rpc';

/**
 * What one account's client says of its session and its server, at one moment: a new object after every change,
 * never mutated.
 */
export interface NativeClientSnapshot {
  /** The signed-in session: authenticated, being refreshed or asked to step up. `null` otherwise. */
  readonly session: ClientAuthenticatedSession | null;
  /**
   * Whether the server has answered the session question at least once. Latched: once known, the answer stays the
   * last one the server gave through a lost connection and the re-read after it, so a screen keeps showing what it
   * showed. Before it, `session === null` says nothing about whether this person is signed in.
   */
  readonly sessionKnown: boolean;
  /** The connection failed or dropped and the client is trying again by itself. */
  readonly connectionLost: boolean;
  /** The last connection attempt or session check failed. */
  readonly clientError: boolean;
}
