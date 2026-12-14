import type { MemoryKeyValueStore } from './MemoryKeyValueStore';
import type { PendingWrite } from './PendingWrite';

export function createMemoryKeyValueStore(
  initial: Readonly<Record<string, string>> = {},
): MemoryKeyValueStore {
  const data = new Map(Object.entries(initial));
  const writes: { key: string; value: string }[] = [];
  let hold: PendingWrite[] | undefined;
  const store: MemoryKeyValueStore = {
    data,
    writes,
    failReads: false,
    failWrites: false,
    getItem: async (key) => {
      if (store.failReads) throw new Error('store unreadable');
      return data.get(key) ?? null;
    },
    setItem: async (key, value) => {
      if (hold !== undefined) {
        const waiting = hold;
        await new Promise<void>((release) => {
          waiting.push({ key, value, release });
        });
      }
      if (store.failWrites) throw new Error('store full');
      data.set(key, value);
      writes.push({ key, value });
    },
    removeItem: async (key) => {
      data.delete(key);
    },
    holdWrites: () => {
      const pending: PendingWrite[] = [];
      hold = pending;
      return {
        pending,
        resume: () => {
          hold = undefined;
          for (const write of pending.splice(0)) write.release();
        },
      };
    },
  };
  return store;
}
