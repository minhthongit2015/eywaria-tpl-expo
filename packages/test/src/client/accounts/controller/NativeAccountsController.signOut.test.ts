/// <reference types="jest" />
import { AccountSignOutFailure } from '@eywaria/eywaria-client';
import {
  DEFAULT_KEY,
  ACCOUNTS_KEY,
  mountAccounts,
  settle,
  storeRemembering,
  type MountedAccounts,
} from '../fixtures';

/** Two remembered accounts, `one` (active) and `two`, both signed in. */
async function twoSignedIn(): Promise<MountedAccounts> {
  const store = storeRemembering(['one', 'ann'], ['two', 'bob']);
  store.data.set(DEFAULT_KEY, 'one');
  const app = await mountAccounts({ store });
  app.host.client('one').answer({ subjectId: 'ann' });
  app.controller.switchAccount('two');
  app.host.client('two').answer({ subjectId: 'bob' });
  app.controller.switchAccount('one');
  return app;
}

const slotsOf = (app: MountedAccounts): string[] =>
  app.controller.getSnapshot().accounts.map((account) => account.slot);

/** Signing out of one account or of all of them: the server is asked, and only what it ended is forgotten. */
describe('NativeAccountsController: signing out', () => {
  describe('one account', () => {
    it('ends the session on the server, forgets the account and moves to the next one', async () => {
      const app = await twoSignedIn();
      const one = app.host.client('one');
      await app.controller.signOutAccount();
      expect(one.signOut).toHaveBeenCalledTimes(1);
      expect(slotsOf(app)).toEqual(['two']);
      expect(app.controller.getSnapshot().activeSlot).toBe('two');
      expect(app.controller.getSnapshot().defaultSlot).toBe('two');
      expect(app.controller.getSnapshot().phase).toBe('signed-in');
      expect(app.host.dispose).toHaveBeenCalledWith('one');
      await app.unmount();
    });

    it('signs out an account that is not the active one, and leaves the active one as it is', async () => {
      const app = await twoSignedIn();
      const one = app.host.client('one');
      const two = app.host.client('two');
      await app.controller.signOutAccount('two');
      expect(two.signOut).toHaveBeenCalledTimes(1);
      expect(one.signOut).not.toHaveBeenCalled();
      expect(slotsOf(app)).toEqual(['one']);
      expect(app.controller.getSnapshot().activeSlot).toBe('one');
      expect(app.controller.getSnapshot().phase).toBe('signed-in');
      expect(app.host.dispose).toHaveBeenCalledWith('two');
      await app.unmount();
    });

    it('forgets nothing when the server call fails, and a retry ends it', async () => {
      const app = await twoSignedIn();
      const client = app.host.client('one');
      client.signOut.mockImplementationOnce(async () => {
        throw new Error('offline');
      });
      await expect(app.controller.signOutAccount()).rejects.toThrow('offline');
      expect(slotsOf(app)).toEqual(['one', 'two']);
      expect(app.controller.getSnapshot().activeSlot).toBe('one');
      expect(app.controller.getSnapshot().phase).toBe('signed-in');
      expect(app.host.dispose).not.toHaveBeenCalled();

      await app.controller.signOutAccount();
      expect(slotsOf(app)).toEqual(['two']);
      expect(app.controller.getSnapshot().activeSlot).toBe('two');
      await app.unmount();
    });

    it('leaves a fresh client that has not heard from the server when the last account signs out', async () => {
      const app = await mountAccounts();
      const old = app.host.client('default');
      old.answer({ subjectId: 'ann' });
      await app.controller.signOutAccount();
      const snapshot = app.controller.getSnapshot();
      expect(snapshot.accounts).toEqual([]);
      expect(snapshot.activeSlot).toBe('default');
      expect(app.controller.activeClient()).not.toBe(old);
      expect(snapshot.active.session).toBeNull();
      expect(app.host.dispose).toHaveBeenCalledWith('default');
      await app.unmount();
    });

    it('asks the server for nothing for an account it already answered as signed out', async () => {
      const app = await twoSignedIn();
      const client = app.host.client('one');
      client.answer(null);
      await app.controller.signOutAccount();
      expect(client.signOut).not.toHaveBeenCalled();
      expect(slotsOf(app)).toEqual(['two']);
      await app.unmount();
    });

    it('does ask the server for an account it has not heard from yet', async () => {
      const app = await mountAccounts({ store: storeRemembering(['one', 'ann'], ['two', 'bob']) });
      const two = app.host.client('two');
      await app.controller.signOutAccount('two');
      expect(two.signOut).toHaveBeenCalledTimes(1);
      expect(slotsOf(app)).toEqual(['one']);
      await app.unmount();
    });

    it('is written to the store, so a relaunch does not bring the account back', async () => {
      const app = await twoSignedIn();
      await app.controller.signOutAccount();
      await app.unmount();
      expect(JSON.parse(app.store.data.get(ACCOUNTS_KEY) ?? '[]')).toEqual([
        { slot: 'two', subjectId: 'bob' },
      ]);
      expect(app.store.data.get(DEFAULT_KEY)).toBe('two');
    });

    it('leaves the other account signed in', async () => {
      const app = await twoSignedIn();
      const two = app.host.client('two');
      await app.controller.signOutAccount();
      expect(app.controller.getSnapshot().statusOf('two')).toBe('signed-in');
      expect(two.signOut).not.toHaveBeenCalled();
      await app.unmount();
    });
  });

  describe('every account', () => {
    it('ends every session, forgets every account once and starts again on the default slot', async () => {
      const app = await twoSignedIn();
      const one = app.host.client('one');
      const two = app.host.client('two');
      const published = app.published();
      await app.controller.signOutAllAccounts();
      expect(one.signOut).toHaveBeenCalledTimes(1);
      expect(two.signOut).toHaveBeenCalledTimes(1);
      const snapshot = app.controller.getSnapshot();
      expect(snapshot.accounts).toEqual([]);
      expect(snapshot.activeSlot).toBe('default');
      expect(snapshot.defaultSlot).toBe('default');
      expect(snapshot.active.session).toBeNull();
      expect(app.host.dispose).toHaveBeenCalledWith('one');
      expect(app.host.dispose).toHaveBeenCalledWith('two');
      expect(app.published()).toBeGreaterThan(published);
      await app.unmount();
    });

    it('asks the server for each account, in parallel, the one not opened yet included', async () => {
      const app = await mountAccounts({ store: storeRemembering(['one', 'ann'], ['two', 'bob']) });
      const releases: (() => void)[] = [];
      const one = app.host.client('one');
      const two = app.host.client('two');
      for (const client of [one, two]) {
        client.signOut.mockImplementation(
          () =>
            new Promise<void>((release) => {
              releases.push(release);
            }),
        );
      }
      const done = app.controller.signOutAllAccounts();
      await settle();
      expect(one.signOut).toHaveBeenCalledTimes(1);
      expect(two.signOut).toHaveBeenCalledTimes(1);
      for (const release of releases) release();
      await done;
      expect(app.controller.getSnapshot().accounts).toEqual([]);
      await app.unmount();
    });

    it('forgets what ended and throws naming what is left when one account cannot be signed out', async () => {
      const app = await twoSignedIn();
      const two = app.host.client('two');
      two.signOut.mockImplementationOnce(async () => {
        throw new Error('offline');
      });
      const failure = await app.controller.signOutAllAccounts().then(
        () => undefined,
        (error: unknown) => error,
      );
      expect(failure).toBeInstanceOf(AccountSignOutFailure);
      expect((failure as AccountSignOutFailure).failedSlots).toEqual(['two']);
      expect(slotsOf(app)).toEqual(['two']);
      expect(app.controller.getSnapshot().activeSlot).toBe('two');
      expect(app.controller.getSnapshot().statusOf('two')).toBe('signed-in');
      expect(app.host.dispose).toHaveBeenCalledWith('one');
      expect(app.host.dispose).not.toHaveBeenCalledWith('two');

      await app.controller.signOutAllAccounts();
      expect(app.controller.getSnapshot().accounts).toEqual([]);
      expect(app.controller.getSnapshot().activeSlot).toBe('default');
      await app.unmount();
    });

    it('asks nothing of the server for accounts already answered as signed out', async () => {
      const app = await twoSignedIn();
      const one = app.host.client('one');
      const two = app.host.client('two');
      one.answer(null);
      two.answer(null);
      await app.controller.signOutAllAccounts();
      expect(one.signOut).not.toHaveBeenCalled();
      expect(two.signOut).not.toHaveBeenCalled();
      expect(app.controller.getSnapshot().accounts).toEqual([]);
      await app.unmount();
    });

    it('asks the server about the active slot too when it has not heard from it, though it is not remembered', async () => {
      const app = await mountAccounts();
      const slot = app.controller.addAccount();
      const client = app.host.client(slot);
      await app.controller.signOutAllAccounts();
      expect(client.signOut).toHaveBeenCalledTimes(1);
      expect(app.controller.getSnapshot().activeSlot).toBe('default');
      await app.unmount();
    });
  });
});
