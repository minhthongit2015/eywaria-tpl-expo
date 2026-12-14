/// <reference types="jest" />
import { isAccountSlot } from '@eywaria/eywaria-client';
import {
  ACCOUNTS_KEY,
  DEFAULT_KEY,
  createFakeClientHost,
  createMemoryKeyValueStore,
  mountAccounts,
  settle,
  storeRemembering,
  untilSnapshot,
} from '../fixtures';

/**
 * Which accounts are remembered, which one the app acts as, and which clients are kept - the cases of the SolidJS
 * `BrowserAccountsProvider`, over the external store.
 */
describe('NativeAccountsController: accounts', () => {
  describe('opening', () => {
    it('acts as the default slot, with no account remembered, when nothing was stored', async () => {
      const app = await mountAccounts();
      const snapshot = app.controller.getSnapshot();
      expect(snapshot.activeSlot).toBe('default');
      expect(snapshot.defaultSlot).toBe('default');
      expect(snapshot.accounts).toEqual([]);
      expect(snapshot.phase).toBe('checking');
      expect(snapshot.resumptionPending).toBe(false);
      await app.unmount();
    });

    it('opens on the stored default account, with the remembered accounts, after a relaunch', async () => {
      const store = storeRemembering(['work', 'ann'], ['home', 'bob']);
      store.data.set(DEFAULT_KEY, 'home');
      const app = await mountAccounts({ store });
      expect(app.controller.getSnapshot().activeSlot).toBe('home');
      expect(app.controller.getSnapshot().defaultSlot).toBe('home');
      expect(app.controller.getSnapshot().accounts.map((account) => account.slot)).toEqual([
        'work',
        'home',
      ]);
      expect(app.host.open).toHaveBeenCalledWith('home');
      await app.unmount();
    });

    it('restores what it can from corrupt storage and opens on the default slot', async () => {
      const store = createMemoryKeyValueStore({
        [ACCOUNTS_KEY]: '[{"slot":"ok","subjectId":"ann"},{"slot":"bad slot","subjectId":"x"},7',
        [DEFAULT_KEY]: 'not a slot!',
      });
      const app = await mountAccounts({ store });
      expect(app.controller.getSnapshot().accounts).toEqual([]);
      expect(app.controller.getSnapshot().activeSlot).toBe('default');
      await app.unmount();
    });

    it('works on a store that cannot be read or written', async () => {
      const store = createMemoryKeyValueStore();
      store.failReads = true;
      store.failWrites = true;
      const app = await mountAccounts({ store });
      expect(app.controller.getSnapshot().activeSlot).toBe('default');
      app.host.client('default').answer({ subjectId: 'ann' });
      expect(app.controller.getSnapshot().accounts).toEqual([
        { slot: 'default', subjectId: 'ann' },
      ]);
      await expect(app.unmount()).resolves.toBeUndefined();
    });

    it('shows the active slot client, the same object until the active slot changes', async () => {
      const app = await mountAccounts();
      const client = app.controller.activeClient();
      expect(client).toBe(app.host.client('default'));
      app.host.client('default').answer({ subjectId: 'ann' });
      expect(app.controller.activeClient()).toBe(client);
      await app.unmount();
    });

    it('has the phase of its active client, as the gate reads it', async () => {
      const app = await mountAccounts();
      const client = app.host.client('default');
      expect(app.controller.getSnapshot().phase).toBe('checking');
      client.setConnectionLost(true);
      expect(app.controller.getSnapshot().phase).toBe('unreachable');
      client.setConnectionLost(false);
      client.answer(null);
      expect(app.controller.getSnapshot().phase).toBe('signed-out');
      client.answer({ subjectId: 'ann' });
      expect(app.controller.getSnapshot().phase).toBe('signed-in');
      expect(app.phases).toEqual([
        'checking',
        'unreachable',
        'checking',
        'signed-out',
        'signed-in',
      ]);
      await app.unmount();
    });
  });

  describe('remembering the signed-in account', () => {
    it('remembers the session of the active slot as it appears', async () => {
      const app = await mountAccounts();
      app.host.client('default').answer({ subjectId: 'ann' });
      expect(app.controller.getSnapshot().accounts).toEqual([
        { slot: 'default', subjectId: 'ann' },
      ]);
      await app.unmount();
      expect(JSON.parse(app.store.data.get(ACCOUNTS_KEY) ?? '[]')).toEqual([
        { slot: 'default', subjectId: 'ann' },
      ]);
    });

    it('remembers a session that was already there when it was opened', async () => {
      const host = createFakeClientHost();
      host.client('default').answer({ subjectId: 'ann' });
      const app = await mountAccounts({ host });
      expect(app.controller.getSnapshot().accounts).toEqual([
        { slot: 'default', subjectId: 'ann' },
      ]);
      await app.unmount();
    });

    it('does nothing in rememberActiveAccount when there is no session', async () => {
      const app = await mountAccounts();
      app.controller.rememberActiveAccount();
      expect(app.controller.getSnapshot().accounts).toEqual([]);
      await app.unmount();
    });

    it('replaces the remembered subject when another person signs in under the same slot', async () => {
      const app = await mountAccounts();
      const client = app.host.client('default');
      client.setProfile({ displayName: 'Ann' });
      client.answer({ subjectId: 'ann' });
      await untilLabel(app, 'Ann');
      client.answer(null);
      client.setProfile({ displayName: 'Bob' });
      client.answer({ subjectId: 'bob' });
      await untilLabel(app, 'Bob');
      expect(app.controller.getSnapshot().accounts).toEqual([
        { slot: 'default', subjectId: 'bob', label: 'Bob' },
      ]);
      await app.unmount();
    });
  });

  describe('adding an account', () => {
    it('makes a fresh valid slot active, with a client of its own, still checking', async () => {
      const app = await mountAccounts();
      const first = app.controller.activeClient();
      const slot = app.controller.addAccount();
      expect(isAccountSlot(slot)).toBe(true);
      expect(slot).not.toBe('default');
      expect(app.controller.getSnapshot().activeSlot).toBe(slot);
      expect(app.controller.activeClient()).not.toBe(first);
      expect(app.controller.activeClient()).toBe(app.host.client(slot));
      expect(app.controller.getSnapshot().phase).toBe('checking');
      await app.unmount();
    });

    it('gives every added account a slot of its own', async () => {
      const app = await mountAccounts();
      const slots = new Set([app.controller.addAccount(), app.controller.addAccount()]);
      expect(slots.size).toBe(2);
      await app.unmount();
    });

    it('closes the client of an added slot the app moves off while nobody signed in under it', async () => {
      const app = await mountAccounts();
      const abandoned = app.controller.addAccount();
      app.controller.addAccount();
      await settle();
      expect(app.host.dispose).toHaveBeenCalledWith(abandoned);
      await app.unmount();
    });

    it('keeps the client of the default slot when the app moves off it unsigned', async () => {
      const app = await mountAccounts();
      const first = app.host.client('default');
      app.controller.addAccount();
      await settle();
      expect(app.host.dispose).not.toHaveBeenCalledWith('default');
      expect(app.host.client('default')).toBe(first);
      await app.unmount();
    });

    it('keeps the client of an added slot that was signed in under', async () => {
      const app = await mountAccounts();
      const slot = app.controller.addAccount();
      app.host.client(slot).answer({ subjectId: 'bob' });
      app.controller.switchAccount('default');
      await settle();
      expect(app.host.dispose).not.toHaveBeenCalledWith(slot);
      expect(app.controller.getSnapshot().statusOf(slot)).toBe('signed-in');
      await app.unmount();
    });
  });

  describe('switching', () => {
    it('retains every client and its session while the app switches between accounts', async () => {
      const app = await mountAccounts();
      const ann = app.controller.activeClient();
      app.host.client('default').answer({ subjectId: 'ann' });
      const slot = app.controller.addAccount();
      app.host.client(slot).answer({ subjectId: 'bob' });
      app.controller.switchAccount('default');
      expect(app.controller.activeClient()).toBe(ann);
      expect(app.controller.getSnapshot().phase).toBe('signed-in');
      expect(app.controller.getSnapshot().active.session?.subject.id).toBe('ann');
      app.controller.switchAccount(slot);
      expect(app.controller.getSnapshot().active.session?.subject.id).toBe('bob');
      expect(app.host.dispose).not.toHaveBeenCalled();
      await app.unmount();
    });

    it('ignores a slot that is not one', async () => {
      const app = await mountAccounts();
      const before = app.controller.getSnapshot();
      app.controller.switchAccount('not a slot!');
      app.controller.switchAccount('');
      expect(app.controller.getSnapshot()).toBe(before);
      await app.unmount();
    });

    it('opens the client of a slot it switches to for the first time', async () => {
      const app = await mountAccounts({ store: storeRemembering(['one', 'ann'], ['two', 'bob']) });
      expect(app.host.open).not.toHaveBeenCalledWith('two');
      app.controller.switchAccount('two');
      expect(app.host.open).toHaveBeenCalledWith('two');
      expect(app.controller.getSnapshot().activeSlot).toBe('two');
      await app.unmount();
    });

    it('does not publish when switching to the slot already active', async () => {
      const app = await mountAccounts();
      const before = app.published();
      app.controller.switchAccount('default');
      expect(app.published()).toBe(before);
      await app.unmount();
    });
  });

  describe('the default account', () => {
    it('makes the active account the one the next launch opens on', async () => {
      const app = await mountAccounts({ store: storeRemembering(['one', 'ann'], ['two', 'bob']) });
      app.controller.switchAccount('two');
      app.controller.setDefaultAccount();
      expect(app.controller.getSnapshot().defaultSlot).toBe('two');
      await app.unmount();
      expect(app.store.data.get(DEFAULT_KEY)).toBe('two');

      const relaunched = await mountAccounts({ store: app.store });
      expect(relaunched.controller.getSnapshot().activeSlot).toBe('two');
      await relaunched.unmount();
    });
  });

  describe('forgetting the active account', () => {
    it('promotes the next account to the default and to the active one', async () => {
      const store = storeRemembering(['one', 'ann'], ['two', 'bob']);
      store.data.set(DEFAULT_KEY, 'one');
      const app = await mountAccounts({ store });
      await app.controller.forgetActiveAccount();
      const snapshot = app.controller.getSnapshot();
      expect(snapshot.accounts.map((account) => account.slot)).toEqual(['two']);
      expect(snapshot.defaultSlot).toBe('two');
      expect(snapshot.activeSlot).toBe('two');
      expect(app.controller.activeClient()).toBe(app.host.client('two'));
      expect(app.host.dispose).toHaveBeenCalledWith('one');
      await app.unmount();
    });

    it('leaves a fresh signed-out client on the slot when the last account is forgotten', async () => {
      const app = await mountAccounts();
      const old = app.host.client('default');
      old.answer({ subjectId: 'ann' });
      await app.controller.forgetActiveAccount();
      const snapshot = app.controller.getSnapshot();
      expect(snapshot.accounts).toEqual([]);
      expect(app.host.dispose).toHaveBeenCalledWith('default');
      expect(app.controller.activeClient()).not.toBe(old);
      expect(snapshot.active.session).toBeNull();
      expect(snapshot.phase).toBe('checking');
      await app.unmount();
    });

    it('forgets nothing remembered for an account that was never signed in', async () => {
      const app = await mountAccounts({ store: storeRemembering(['one', 'ann']) });
      const slot = app.controller.addAccount();
      await app.controller.forgetActiveAccount();
      expect(app.controller.getSnapshot().accounts.map((account) => account.slot)).toEqual(['one']);
      expect(app.controller.getSnapshot().activeSlot).toBe(slot);
      await app.unmount();
    });
  });

  describe('one account ending', () => {
    it('leaves the other accounts, and their clients, as they were', async () => {
      const app = await mountAccounts();
      app.host.client('default').answer({ subjectId: 'ann' });
      const slot = app.controller.addAccount();
      app.host.client(slot).answer({ subjectId: 'bob' });
      app.host.client('default').answer(null);
      const snapshot = app.controller.getSnapshot();
      expect(snapshot.statusOf('default')).toBe('signed-out');
      expect(snapshot.statusOf(slot)).toBe('signed-in');
      expect(snapshot.accounts.map((account) => account.slot).sort()).toEqual(
        ['default', slot].sort(),
      );
      expect(app.host.dispose).not.toHaveBeenCalled();
      await app.unmount();
    });

    it('reads a slot nobody has heard from as unknown, never as signed out', async () => {
      const store = storeRemembering(['one', 'ann'], ['two', 'bob']);
      store.data.set(DEFAULT_KEY, 'one');
      const app = await mountAccounts({ store });
      expect(app.controller.getSnapshot().statusOf('one')).toBe('unknown');
      expect(app.controller.getSnapshot().statusOf('two')).toBe('unknown');
      expect(app.controller.getSnapshot().statusOf('never-seen')).toBe('unknown');
      app.host.client('one').answer(null);
      expect(app.controller.getSnapshot().statusOf('one')).toBe('signed-out');
      await app.unmount();
    });
  });

  describe('the session check', () => {
    it('checks the active client, and after a switch the new active one', async () => {
      const store = storeRemembering(['one', 'ann'], ['two', 'bob']);
      store.data.set(DEFAULT_KEY, 'one');
      const app = await mountAccounts({ store });
      await app.controller.checkSession();
      expect(app.host.client('one').checkSession).toHaveBeenCalledTimes(1);
      app.controller.switchAccount('two');
      await app.controller.checkSession();
      expect(app.host.client('two').checkSession).toHaveBeenCalledTimes(1);
      expect(app.host.client('one').checkSession).toHaveBeenCalledTimes(1);
      await app.unmount();
    });
  });

  describe('publishing', () => {
    it('hands out a new frozen snapshot on every change of any piece, and the same one otherwise', async () => {
      const app = await mountAccounts();
      const first = app.controller.getSnapshot();
      expect(Object.isFrozen(first)).toBe(true);
      expect(app.controller.getSnapshot()).toBe(first);

      app.host.client('default').answer(null);
      const second = app.controller.getSnapshot();
      expect(second).not.toBe(first);

      app.host.client('default').answer(null);
      expect(app.controller.getSnapshot()).toBe(second);
      await app.unmount();
    });

    it('publishes when another opened client changes state, the active one untouched', async () => {
      const app = await mountAccounts();
      app.host.client('default').answer({ subjectId: 'ann' });
      const slot = app.controller.addAccount();
      app.host.client(slot).answer({ subjectId: 'bob' });
      app.controller.switchAccount('default');
      const before = app.controller.getSnapshot();
      const published = app.published();
      app.host.client(slot).answer(null);
      expect(app.published()).toBe(published + 1);
      expect(app.controller.getSnapshot()).not.toBe(before);
      expect(app.controller.getSnapshot().active).toBe(before.active);
      expect(app.controller.getSnapshot().statusOf(slot)).toBe('signed-out');
      await app.unmount();
    });

    it('tells a listener once per change, and not after it unsubscribed', async () => {
      const app = await mountAccounts();
      const listener = jest.fn();
      const unsubscribe = app.controller.subscribe(listener);
      app.host.client('default').answer(null);
      expect(listener).toHaveBeenCalledTimes(1);
      unsubscribe();
      app.host.client('default').answer({ subjectId: 'ann' });
      expect(listener).toHaveBeenCalledTimes(1);
      await app.unmount();
    });
  });

  describe('disposing', () => {
    it('closes every client once, writes what is still queued, and goes quiet', async () => {
      const app = await mountAccounts();
      app.host.client('default').answer({ subjectId: 'ann' });
      const listener = jest.fn();
      app.controller.subscribe(listener);
      const held = app.store.holdWrites();
      app.controller.setDefaultAccount();
      let disposed = false;
      const done = app.controller.dispose().then(() => {
        disposed = true;
      });
      await settle();
      expect(disposed).toBe(false);
      held.resume();
      await done;
      expect(app.host.dispose).toHaveBeenCalledTimes(1);
      expect(app.host.dispose).toHaveBeenCalledWith();
      expect(app.store.data.get(DEFAULT_KEY)).toBe('default');
      listener.mockClear();
      app.host.client('default').answer(null);
      expect(listener).not.toHaveBeenCalled();
    });

    it('is idempotent: a second call closes nothing again', async () => {
      const app = await mountAccounts();
      await app.controller.dispose();
      await app.controller.dispose();
      expect(app.host.dispose).toHaveBeenCalledTimes(1);
    });

    it('reports a host that cannot close, and still writes what is queued', async () => {
      const app = await mountAccounts();
      app.controller.setDefaultAccount();
      app.host.dispose.mockImplementation(async () => {
        throw new Error('stuck');
      });
      await expect(app.controller.dispose()).rejects.toThrow('stuck');
      expect(app.store.data.get(DEFAULT_KEY)).toBe('default');
    });

    it('does not reject for a slot client that cannot be closed along the way', async () => {
      const app = await mountAccounts();
      app.host.dispose.mockImplementation(async () => {
        throw new Error('stuck');
      });
      app.controller.addAccount();
      app.controller.addAccount();
      await settle();
      expect(app.host.dispose).toHaveBeenCalledTimes(1);
      app.host.dispose.mockImplementation(async () => undefined);
      await expect(app.controller.dispose()).resolves.toBeUndefined();
    });
  });
});

/** Waits, by subscription, for the active account to carry `label`. */
async function untilLabel(
  app: Awaited<ReturnType<typeof mountAccounts>>,
  label: string,
): Promise<void> {
  await untilSnapshot(app.controller, (snapshot) =>
    snapshot.accounts.some((account) => account.label === label),
  );
}
