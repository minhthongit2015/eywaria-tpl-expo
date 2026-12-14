/// <reference types="jest" />
import { AccountSignOutFailure } from '@eywaria/eywaria-client';
import {
  DEFAULT_KEY,
  mountAccounts,
  mountTwoResumed,
  refusalWith,
  scopeOf,
  settle,
  storeHolding,
  untilSnapshot,
  storeRemembering,
} from '../fixtures';

/** The saved sign-in follows the account out: removed with the account's sign-out, never touching another's. */
describe('NativeAccountsController: signing out with saved sign-ins', () => {
  it("removes only that account's credential, with no call to the server: the sign-out ended the family", async () => {
    const store = await storeHolding('default', 'slot-b');
    const app = await mountTwoResumed(store);
    const first = app.host.client('default');

    await app.controller.signOutAccount('default');

    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    expect((await store.get(scopeOf('slot-b')))?.credential).toBe('rsm1.slot-b.next');
    expect(first.server.revoke).not.toHaveBeenCalled();
    await app.unmount();
  });

  it('does not spend the credential it is removing: signing out is not a session that expired', async () => {
    const store = await storeHolding('default', 'slot-b');
    const app = await mountTwoResumed(store);
    const first = app.host.client('default');
    expect(first.server.exchange).toHaveBeenCalledTimes(1);

    await app.controller.signOutAccount('default');
    await settle();

    expect(first.server.exchange).toHaveBeenCalledTimes(1);
    expect(app.controller.getSnapshot().accounts.map((account) => account.slot)).toEqual([
      'slot-b',
    ]);
    await app.unmount();
  });

  it('leaves the other account resumable by a new start, with the successor it was given', async () => {
    const store = await storeHolding('default', 'slot-b');
    const first = await mountTwoResumed(store);
    await first.controller.signOutAccount('default');
    await first.unmount();

    const deviceStore = first.store;
    const second = await mountAccounts({ store: deviceStore, sessionResumption: { store } });
    const client = second.host.client('slot-b');
    client.server.resumesAs = 'bob';
    client.answer(null);
    await untilSnapshot(second.controller, () => client.server.exchange.mock.calls.length === 1);

    expect(client.server.exchange.mock.calls[0]?.[0]).toMatchObject({
      credential: 'rsm1.slot-b.next',
    });
    await second.unmount();
  });

  it('keeps the credential when the sign-out fails, so the same call is the retry', async () => {
    const store = await storeHolding('default', 'slot-b');
    const app = await mountTwoResumed(store);
    app.host.client('default').signOut.mockRejectedValueOnce(new Error('offline'));

    await expect(app.controller.signOutAccount('default')).rejects.toThrow('offline');

    expect((await store.get(scopeOf('default')))?.credential).toBe('rsm1.default.next');
    await app.unmount();
  });

  it('asks the server to end the family of an account whose session had already ended, with its credential', async () => {
    const store = await storeHolding('default', 'slot-b');
    const app = await mountTwoResumed(store);
    const second = app.host.client('slot-b');
    second.answer(null);
    await settle();

    await app.controller.signOutAccount('slot-b');

    expect(second.server.revoke).toHaveBeenCalledTimes(1);
    expect(second.server.revoke.mock.calls[0]?.[0]).toEqual({ credential: 'rsm1.slot-b.next' });
    await expect(store.get(scopeOf('slot-b'))).resolves.toBeUndefined();
    expect((await store.get(scopeOf('default')))?.credential).toBe('rsm1.default.next');
    await app.unmount();
  });

  it('is not stopped by a store that cannot remove the credential', async () => {
    const store = await storeHolding('default', 'slot-b');
    const app = await mountTwoResumed(store);
    store.remove = () => Promise.reject(new Error('keychain locked'));

    await expect(app.controller.signOutAccount('default')).resolves.toBeUndefined();

    expect(app.controller.getSnapshot().accounts.map((account) => account.slot)).toEqual([
      'slot-b',
    ]);
    await app.unmount();
  });

  it('removes the credential of every account signed out, and keeps those whose sign-out failed', async () => {
    const store = await storeHolding('default', 'slot-b');
    const app = await mountTwoResumed(store);
    app.host.client('slot-b').signOut.mockRejectedValueOnce(new Error('offline'));

    await expect(app.controller.signOutAllAccounts()).rejects.toBeInstanceOf(AccountSignOutFailure);

    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    expect((await store.get(scopeOf('slot-b')))?.credential).toBe('rsm1.slot-b.next');
    await app.unmount();
  });

  it('removes every credential when all accounts sign out', async () => {
    const store = await storeHolding('default', 'slot-b');
    const app = await mountTwoResumed(store);

    await app.controller.signOutAllAccounts();

    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    await expect(store.get(scopeOf('slot-b'))).resolves.toBeUndefined();
    await app.unmount();
  });
});

describe('NativeAccountsController: forgetting the active account with a saved sign-in', () => {
  async function signedOutWithCredential(...slots: string[]) {
    const store = await storeHolding(...slots);
    const deviceStore = storeRemembering(['default', 'ann'], ['slot-b', 'bob']);
    deviceStore.data.set(DEFAULT_KEY, 'default');
    const app = await mountAccounts({ store: deviceStore, sessionResumption: { store } });
    const client = app.host.client('default');
    client.server.exchange.mockRejectedValue(refusalWith('SESSION_RESUMPTION_TOO_MANY_ATTEMPTS'));
    client.answer(null);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-out');
    return { app, store, client };
  }

  it('asks the server to end the family with the credential, then removes it, before the client is closed', async () => {
    const { app, store, client } = await signedOutWithCredential('default');

    await app.controller.forgetActiveAccount();

    expect(client.server.revoke).toHaveBeenCalledWith({ credential: 'rsm1.default.held' });
    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    expect(client.server.revoke.mock.invocationCallOrder[0]).toBeLessThan(
      app.host.dispose.mock.invocationCallOrder[0] as number,
    );
    await app.unmount();
  });

  it('still forgets the account when the server cannot be asked, and keeps the other accounts', async () => {
    const { app, store, client } = await signedOutWithCredential('default', 'slot-b');
    client.server.revoke.mockRejectedValue(new Error('offline'));

    await expect(app.controller.forgetActiveAccount()).resolves.toBeUndefined();

    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    expect((await store.get(scopeOf('slot-b')))?.credential).toBe('rsm1.slot-b.held');
    expect(app.controller.getSnapshot().accounts.map((account) => account.slot)).toEqual([
      'slot-b',
    ]);
    await app.unmount();
  });
});
