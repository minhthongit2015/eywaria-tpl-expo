import {
  accountStorageKeysOf,
  DEFAULT_ACCOUNT_SLOT,
  isAccountSlot,
  parseAccounts,
  type AccountsStoragePort,
  type AccountStorageKeys,
  type BrowserAccount,
} from '@eywaria/eywaria-client';
import type { AsyncKeyValueStore } from './AsyncKeyValueStore';

/**
 * The shared accounts registry's storage port over an asynchronous store (AsyncStorage on a device).
 *
 * `AccountsStoragePort` is synchronous because the registry reads and writes it inside one call, and the
 * store is not, so this port is a cache with a write-through: `open` reads both keys once and validates what it
 * read (`parseAccounts`, `isAccountSlot`: whatever wrote the store last is untrusted input, and a store that
 * cannot be read is an empty one, never an error on first paint), every read after it answers from memory,
 * and every write updates memory at once and queues the store write behind the earlier ones.
 *
 * ## Why the writes are queued one behind another
 *
 * Two un-awaited `setItem` calls on one key may settle in either order on a native store, and the older value
 * would then be the one that survives a relaunch. Each write is therefore started only when the one before it
 * has settled, so the stored value is always the last one the registry wrote. A write that fails is lost
 * silently, as the port contract says (a full or locked store costs only that the next launch opens the default
 * account); the queue goes on with the next one. `flush()` resolves when everything written so far has settled,
 * which is what a caller awaits before the process may be torn down.
 *
 * ## Why there is nothing to subscribe to
 *
 * A device has one process writing this store, so no other writer's change can arrive: `subscribe` never calls
 * its listener (the browser port's cross-tab events have no counterpart here), and the unsubscribe it returns does nothing.
 */
export class AsyncStorageAccountsPortImpl implements AccountsStoragePort {
  #accounts: readonly BrowserAccount[];
  #defaultSlot: string;
  #queue: Promise<void> = Promise.resolve();

  private constructor(
    private readonly store: AsyncKeyValueStore,
    private readonly keys: AccountStorageKeys,
    accounts: readonly BrowserAccount[],
    defaultSlot: string,
  ) {
    this.#accounts = accounts;
    this.#defaultSlot = defaultSlot;
  }

  /** Reads the two keys of `namespace` once and returns the port over them. Never rejects. */
  static async open(
    store: AsyncKeyValueStore,
    namespace: string,
  ): Promise<AsyncStorageAccountsPortImpl> {
    const keys = accountStorageKeysOf(namespace);
    const [accounts, defaultSlot] = await Promise.all([
      readOrNull(store, keys.accounts),
      readOrNull(store, keys.defaultSlot),
    ]);
    return new AsyncStorageAccountsPortImpl(
      store,
      keys,
      parseAccounts(accounts),
      defaultSlot !== null && isAccountSlot(defaultSlot) ? defaultSlot : DEFAULT_ACCOUNT_SLOT,
    );
  }

  readAccounts(): readonly BrowserAccount[] {
    return this.#accounts;
  }

  writeAccounts(accounts: readonly BrowserAccount[]): void {
    this.#accounts = accounts;
    this.#enqueue(this.keys.accounts, JSON.stringify(accounts));
  }

  readDefaultSlot(): string {
    return this.#defaultSlot;
  }

  writeDefaultSlot(slot: string): void {
    this.#defaultSlot = slot;
    this.#enqueue(this.keys.defaultSlot, slot);
  }

  subscribe(): () => void {
    return () => undefined;
  }

  /** Resolves once every write made so far has reached the store (or failed). Never rejects. */
  flush(): Promise<void> {
    return this.#queue;
  }

  #enqueue(key: string, value: string): void {
    this.#queue = this.#queue.then(() => this.store.setItem(key, value)).catch(() => undefined);
  }
}

async function readOrNull(store: AsyncKeyValueStore, key: string): Promise<string | null> {
  try {
    return await store.getItem(key);
  } catch {
    return null;
  }
}
