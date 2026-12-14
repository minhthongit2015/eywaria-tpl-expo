import type { AnyEywariaClient } from '@eywaria/eywaria-client';
import type { NativeClientSnapshot } from './NativeClientSnapshot';

/**
 * One account's Eywaria client as an external store: what a UI framework subscribes to, with no reactivity of its own.
 *
 * `subscribe` and `snapshot` have the shape React's `useSyncExternalStore` takes, and `snapshot()` returns the same
 * object until something changed.
 */
export interface NativeAccountClient {
  readonly client: AnyEywariaClient;
  /** Calls `listener` after every change of the snapshot; returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
  snapshot(): NativeClientSnapshot;
  /**
   * Asks the server who is signed in. Never rejects: a failed check is `clientError` in the snapshot, and the client
   * schedules its own reconnect, whose connection re-reads the session.
   */
  checkSession(): Promise<void>;
}
