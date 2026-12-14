import {
  ClientAuthenticationStatus,
  type ClientAuthenticatedSession,
  type ClientAuthenticationState,
} from '@eywaria/authentication-rpc';
import { EywariaClientEventType, type AnyEywariaClient } from '@eywaria/eywaria-client';
import type { NativeAccountClient } from './NativeAccountClient';
import type { NativeClientSnapshot } from './NativeClientSnapshot';

/**
 * A client's events as an external store - the native counterpart of what `EywariaClientSolidJSImpl` does with signals.
 *
 * - `sessionKnown` latches on the first authentication-state event: every state the base client announces came
 *   from the server (or, `refreshing`, from one the server had already confirmed), and its starting value is never
 *   announced.
 * - `connectionLost` is a connection that closed with an error; a close with none is this client being disposed.
 * - `clientError` is the last connection or check failure, cleared by the next answer of the server.
 *
 * Nothing here polls: every field moves on an event, or on the one check `checkSession` makes.
 */
export class NativeAccountClientImpl implements NativeAccountClient {
  readonly #listeners = new Set<() => void>();
  #snapshot: NativeClientSnapshot;
  #detach: (() => void) | undefined;

  constructor(readonly client: AnyEywariaClient) {
    this.#snapshot = Object.freeze({
      session: sessionOf(client.authenticationState),
      sessionKnown: false,
      connectionLost: false,
      clientError: false,
    });
    const onAuthenticationState = (event: { readonly state: ClientAuthenticationState }): void => {
      this.#patch({
        session: sessionOf(event.state),
        sessionKnown: true,
        clientError: false,
      });
    };
    const onConnectionState = (event: {
      readonly connected: boolean;
      readonly error?: unknown;
    }): void => {
      const failed = event.error !== undefined;
      this.#patch({ connectionLost: !event.connected && failed, clientError: failed });
    };
    client.on(EywariaClientEventType.AUTHENTICATION_STATE_CHANGED, onAuthenticationState);
    client.on(EywariaClientEventType.CONNECTION_STATE_CHANGED, onConnectionState);
    this.#detach = () => {
      client.off(EywariaClientEventType.AUTHENTICATION_STATE_CHANGED, onAuthenticationState);
      client.off(EywariaClientEventType.CONNECTION_STATE_CHANGED, onConnectionState);
    };
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  snapshot(): NativeClientSnapshot {
    return this.#snapshot;
  }

  async checkSession(): Promise<void> {
    try {
      await this.client.refreshAuthenticationState();
      this.#patch({ clientError: false });
    } catch {
      this.#patch({ clientError: true });
    }
  }

  /** Stops listening to the client; what the snapshot held stays readable. Idempotent. */
  detach(): void {
    this.#detach?.();
    this.#detach = undefined;
    this.#listeners.clear();
  }

  #patch(change: Partial<NativeClientSnapshot>): void {
    const next: NativeClientSnapshot = { ...this.#snapshot, ...change };
    if (
      next.session === this.#snapshot.session &&
      next.sessionKnown === this.#snapshot.sessionKnown &&
      next.connectionLost === this.#snapshot.connectionLost &&
      next.clientError === this.#snapshot.clientError
    ) {
      return;
    }
    this.#snapshot = Object.freeze(next);
    for (const listener of [...this.#listeners]) listener();
  }
}

function sessionOf(state: ClientAuthenticationState): ClientAuthenticatedSession | null {
  return state.status === ClientAuthenticationStatus.AUTHENTICATED ||
    state.status === ClientAuthenticationStatus.REFRESHING ||
    state.status === ClientAuthenticationStatus.STEP_UP_REQUIRED
    ? state.session
    : null;
}
