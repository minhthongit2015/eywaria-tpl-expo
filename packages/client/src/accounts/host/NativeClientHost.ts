import type { NativeAccountClient } from '../client';

/**
 * One Eywaria client per account slot, for the whole app.
 *
 * `open` answers a slot's client at once and connects in the background, which is what lets a screen render on the
 * frame it mounts rather than a round trip later; the same object comes back until the slot is disposed.
 */
export interface NativeClientHost {
  /** The slot's client, made on first use. */
  open(slot: string): NativeAccountClient;
  /** Closes one slot's client and its modules, or every client when no slot is given. Settles even when a module fails to close. */
  dispose(slot?: string): Promise<void>;
}
