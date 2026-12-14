import type { ClientAuthenticationState } from '@eywaria/authentication-rpc';
import type { AnyEywariaClient } from '@eywaria/eywaria-client';

/** A base client that does only what the native wrappers use: events, an authentication state, a session check and an instance registration. */
export interface FakeEventClient {
  readonly client: AnyEywariaClient;
  /** Sets what `client.authenticationState` reads, with no event. */
  setState(state: ClientAuthenticationState): void;
  /** Announces an event of the given type to every listener of it. */
  emit(type: string, event: unknown): void;
  /** How many listeners of the type are attached. */
  listenerCount(type: string): number;
  readonly refreshAuthenticationState: jest.Mock;
  readonly registerInstance: jest.Mock;
}
