import type { AsyncKeyValueStore } from '@eywaria-tpl-expo/client';
import type { PendingWrite } from './PendingWrite';

/** An in-memory `AsyncKeyValueStore` with the controls a test needs: what it holds, what reached it, and when a write settles. */
export interface MemoryKeyValueStore extends AsyncKeyValueStore {
  /** The stored entries, as a relaunch would read them. */
  readonly data: Map<string, string>;
  /** Every `setItem` that has settled, in the order it settled. */
  readonly writes: { readonly key: string; readonly value: string }[];
  /** Reads reject while true. */
  failReads: boolean;
  /** Writes reject while true. */
  failWrites: boolean;
  /**
   * From now on a write settles only when the test says so: each `setItem` call waits in `pending` until its `release` runs.
   * Returns the call that ends the pause and settles every waiting write.
   */
  holdWrites(): { readonly pending: PendingWrite[]; resume(): void };
}
