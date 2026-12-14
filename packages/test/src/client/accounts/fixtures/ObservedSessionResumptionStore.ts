import {
  MemorySessionResumptionStoreImpl,
  type StoredSessionResumption,
} from '@eywaria/eywaria-client';

/** The in-memory saved-sign-in store, telling the test when an entry changes so it can wait for a write with no poll. */
export class ObservedSessionResumptionStore extends MemorySessionResumptionStoreImpl {
  readonly #watchers = new Set<() => void>();

  override async set(scope: string, value: StoredSessionResumption): Promise<void> {
    await super.set(scope, value);
    this.#notify();
  }

  override async remove(scope: string): Promise<void> {
    await super.remove(scope);
    this.#notify();
  }

  /** Resolves with the entry of `scope` as soon as it satisfies `accepts` (now, or after a later write). */
  async untilEntry(
    scope: string,
    accepts: (entry: StoredSessionResumption | undefined) => boolean,
  ): Promise<StoredSessionResumption | undefined> {
    for (;;) {
      const entry = await this.get(scope);
      if (accepts(entry)) return entry;
      await new Promise<void>((changed) => {
        const watcher = (): void => {
          this.#watchers.delete(watcher);
          changed();
        };
        this.#watchers.add(watcher);
      });
    }
  }

  #notify(): void {
    for (const watcher of [...this.#watchers]) watcher();
  }
}
