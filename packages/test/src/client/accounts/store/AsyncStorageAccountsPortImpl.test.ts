/// <reference types="jest" />
import { AsyncStorageAccountsPortImpl } from '@eywaria-tpl-expo/client';
import {
  ACCOUNTS_KEY,
  DEFAULT_KEY,
  NAMESPACE,
  createMemoryKeyValueStore,
  settle,
} from '../fixtures';

/**
 * The accounts registry's storage port over an asynchronous store: what a launch reads back (and distrusts), what a relaunch
 * finds, and the order writes reach a store that may settle two calls in either order.
 */
describe('AsyncStorageAccountsPortImpl', () => {
  describe('opening', () => {
    it('opens empty on a store that holds nothing, on the default slot', async () => {
      const port = await AsyncStorageAccountsPortImpl.open(createMemoryKeyValueStore(), NAMESPACE);
      expect(port.readAccounts()).toEqual([]);
      expect(port.readDefaultSlot()).toBe('default');
    });

    it('reads what an earlier launch wrote, label included', async () => {
      const store = createMemoryKeyValueStore({
        [ACCOUNTS_KEY]: JSON.stringify([
          { slot: 'work', subjectId: 'ann', label: 'Ann' },
          { slot: 'home', subjectId: 'bob' },
        ]),
        [DEFAULT_KEY]: 'work',
      });
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      expect(port.readAccounts()).toEqual([
        { slot: 'work', subjectId: 'ann', label: 'Ann' },
        { slot: 'home', subjectId: 'bob' },
      ]);
      expect(port.readDefaultSlot()).toBe('work');
    });

    it('treats stored accounts that are not a list as no accounts', async () => {
      for (const stored of ['not json', '{"slot":"a"}', '42', 'null', '"text"']) {
        const store = createMemoryKeyValueStore({ [ACCOUNTS_KEY]: stored });
        const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
        expect(port.readAccounts()).toEqual([]);
      }
    });

    it('drops a malformed entry alone and keeps the first of a slot listed twice', async () => {
      const store = createMemoryKeyValueStore({
        [ACCOUNTS_KEY]: JSON.stringify([
          { slot: 'one', subjectId: 'ann' },
          null,
          'text',
          { slot: 'bad slot!', subjectId: 'x' },
          { slot: 'two', subjectId: '' },
          { slot: 'three', subjectId: 7 },
          { slot: 'one', subjectId: 'someone-else' },
          { slot: 'four', subjectId: 'bob', label: 12 },
        ]),
      });
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      expect(port.readAccounts()).toEqual([
        { slot: 'one', subjectId: 'ann' },
        { slot: 'four', subjectId: 'bob' },
      ]);
    });

    it('falls back to the default slot when the stored default is not a slot', async () => {
      for (const stored of ['has space', '', 'a/b', 'x'.repeat(129)]) {
        const store = createMemoryKeyValueStore({ [DEFAULT_KEY]: stored });
        const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
        expect(port.readDefaultSlot()).toBe('default');
      }
    });

    it('opens empty, without rejecting, on a store that cannot be read', async () => {
      const store = createMemoryKeyValueStore({
        [ACCOUNTS_KEY]: JSON.stringify([{ slot: 'one', subjectId: 'ann' }]),
        [DEFAULT_KEY]: 'one',
      });
      store.failReads = true;
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      expect(port.readAccounts()).toEqual([]);
      expect(port.readDefaultSlot()).toBe('default');
    });

    it('reads the keys of its own namespace only', async () => {
      const store = createMemoryKeyValueStore({
        'other.accounts': JSON.stringify([{ slot: 'one', subjectId: 'ann' }]),
        'other.default-account': 'one',
      });
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      expect(port.readAccounts()).toEqual([]);
      expect(port.readDefaultSlot()).toBe('default');
    });
  });

  describe('writing', () => {
    it('answers from memory at once, before the store has settled the write', async () => {
      const store = createMemoryKeyValueStore();
      const held = store.holdWrites();
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      port.writeAccounts([{ slot: 'one', subjectId: 'ann' }]);
      port.writeDefaultSlot('one');
      expect(port.readAccounts()).toEqual([{ slot: 'one', subjectId: 'ann' }]);
      expect(port.readDefaultSlot()).toBe('one');
      expect(store.data.size).toBe(0);
      held.resume();
      await port.flush();
    });

    it('is found by a relaunch: a second port over the same store reads what the first wrote', async () => {
      const store = createMemoryKeyValueStore();
      const first = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      first.writeAccounts([{ slot: 'one', subjectId: 'ann', label: 'Ann' }]);
      first.writeDefaultSlot('one');
      await first.flush();

      const second = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      expect(second.readAccounts()).toEqual([{ slot: 'one', subjectId: 'ann', label: 'Ann' }]);
      expect(second.readDefaultSlot()).toBe('one');
    });

    it('starts a write only when the one before it has settled, so the last write is the one kept', async () => {
      const store = createMemoryKeyValueStore();
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      const held = store.holdWrites();
      port.writeAccounts([{ slot: 'one', subjectId: 'ann' }]);
      port.writeAccounts([
        { slot: 'one', subjectId: 'ann' },
        { slot: 'two', subjectId: 'bob' },
      ]);
      port.writeAccounts([{ slot: 'two', subjectId: 'bob' }]);
      await settle();
      expect(held.pending).toHaveLength(1);
      expect(JSON.parse(held.pending[0]?.value ?? 'null')).toEqual([
        { slot: 'one', subjectId: 'ann' },
      ]);

      held.resume();
      await port.flush();
      expect(store.writes.map((write) => write.key)).toEqual([
        ACCOUNTS_KEY,
        ACCOUNTS_KEY,
        ACCOUNTS_KEY,
      ]);
      expect(JSON.parse(store.data.get(ACCOUNTS_KEY) ?? 'null')).toEqual([
        { slot: 'two', subjectId: 'bob' },
      ]);
    });

    it('keeps the order across the two keys', async () => {
      const store = createMemoryKeyValueStore();
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      port.writeDefaultSlot('a');
      port.writeAccounts([]);
      port.writeDefaultSlot('b');
      await port.flush();
      expect(store.writes.map((write) => `${write.key}=${write.value}`)).toEqual([
        `${DEFAULT_KEY}=a`,
        `${ACCOUNTS_KEY}=[]`,
        `${DEFAULT_KEY}=b`,
      ]);
    });

    it('resolves flush only once everything written so far has reached the store', async () => {
      const store = createMemoryKeyValueStore();
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      const held = store.holdWrites();
      port.writeDefaultSlot('late');
      let flushed = false;
      void port.flush().then(() => {
        flushed = true;
      });
      await settle();
      expect(flushed).toBe(false);
      held.resume();
      await port.flush();
      await settle();
      expect(flushed).toBe(true);
      expect(store.data.get(DEFAULT_KEY)).toBe('late');
    });

    it('loses a failed write silently and goes on with the next, with memory still right', async () => {
      const store = createMemoryKeyValueStore();
      const port = await AsyncStorageAccountsPortImpl.open(store, NAMESPACE);
      store.failWrites = true;
      port.writeDefaultSlot('lost');
      await expect(port.flush()).resolves.toBeUndefined();
      expect(store.data.has(DEFAULT_KEY)).toBe(false);
      expect(port.readDefaultSlot()).toBe('lost');

      store.failWrites = false;
      port.writeDefaultSlot('kept');
      await port.flush();
      expect(store.data.get(DEFAULT_KEY)).toBe('kept');
    });
  });

  describe('subscribing', () => {
    it('never calls the listener and returns an unsubscribe that does nothing', async () => {
      const port = await AsyncStorageAccountsPortImpl.open(createMemoryKeyValueStore(), NAMESPACE);
      const listener = jest.fn();
      const unsubscribe = (port.subscribe as (listener: () => void) => () => void)(listener);
      port.writeDefaultSlot('other');
      await port.flush();
      expect(listener).not.toHaveBeenCalled();
      expect(() => unsubscribe()).not.toThrow();
    });
  });
});
