import { ACCOUNTS_KEY } from './ACCOUNTS_KEY';
import type { MemoryKeyValueStore } from './MemoryKeyValueStore';
import { createMemoryKeyValueStore } from './createMemoryKeyValueStore';

/** A device store that already remembers these accounts, as the registry would have written them. */
export function storeRemembering(
  ...accounts: [slot: string, subjectId: string][]
): MemoryKeyValueStore {
  return createMemoryKeyValueStore({
    [ACCOUNTS_KEY]: JSON.stringify(accounts.map(([slot, subjectId]) => ({ slot, subjectId }))),
  });
}
