/// <reference types="jest" />
import { SessionResumptionErrorCode } from '@eywaria/eywaria-client';
import {
  APP,
  DEVICE,
  ObservedSessionResumptionStore,
  mountAccounts,
  refusalWith,
  scopeOf,
  settle,
  storeHolding,
  untilSnapshot,
  untilStatus,
} from '../fixtures';

/** A native shell opening with a saved sign-in: what is spent, when, and what the app is shown on the way. */
describe('NativeAccountsController: starting with a saved sign-in', () => {
  it('opens the session from the stored credential and never shows the sign-in on the way', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    const server = app.host.client('default').server;
    server.resumesAs = 'ann';

    app.host.client('default').answer(null);
    await untilStatus(app.controller, 'default', 'signed-in');

    expect(server.exchange).toHaveBeenCalledTimes(1);
    expect(server.exchange.mock.calls[0]?.[0]).toMatchObject({
      credential: 'rsm1.default.held',
      clientId: APP,
      deviceId: DEVICE,
    });
    await expect(store.get(scopeOf('default'))).resolves.toEqual({
      credential: 'rsm1.default.next',
      deviceId: DEVICE,
    });
    expect(app.phases).toEqual(['checking', 'signed-in']);
    expect(app.controller.getSnapshot().accounts).toEqual([
      expect.objectContaining({ slot: 'default', subjectId: 'ann' }),
    ]);
    await app.unmount();
  });

  it('keeps the phase at checking while the saved sign-in is pending, though the server said no session', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    expect(app.controller.getSnapshot().resumptionPending).toBe(true);
    app.host.client('default').answer(null);
    expect(app.controller.getSnapshot().phase).toBe('checking');
    expect(app.controller.getSnapshot().resumptionPending).toBe(true);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-in');
    expect(app.controller.getSnapshot().resumptionPending).toBe(false);
    await app.unmount();
  });

  it('names the app the shell was given, not the definition, when it gives one', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({
      sessionResumption: { store, clientId: 'tauri-app-desktop' },
    });
    const server = app.host.client('default').server;

    app.host.client('default').answer(null);
    await untilStatus(app.controller, 'default', 'signed-in');

    expect(server.exchange.mock.calls[0]?.[0]).toMatchObject({ clientId: 'tauri-app-desktop' });
    await app.unmount();
  });

  it('is not asked again for a session it just opened: no credential is issued over the resumed one', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    const server = app.host.client('default').server;

    app.host.client('default').answer(null);
    await untilStatus(app.controller, 'default', 'signed-in');
    await settle();

    expect(server.issue).not.toHaveBeenCalled();
    await app.unmount();
  });

  it('leaves an ordinary signed-out account, and forgets the credential, when the server says it is not valid', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    const server = app.host.client('default').server;
    server.exchange.mockRejectedValue(refusalWith(SessionResumptionErrorCode.NOT_VALID));

    app.host.client('default').answer(null);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-out');

    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    expect(app.controller.getSnapshot().statusOf('default')).toBe('signed-out');
    expect(app.phases).toEqual(['checking', 'signed-out']);
    await app.unmount();
  });

  it('keeps the credential for the next start, and shows the sign-in, when it is refused for too many attempts', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    app.host
      .client('default')
      .server.exchange.mockRejectedValue(refusalWith(SessionResumptionErrorCode.TOO_MANY_ATTEMPTS));

    app.host.client('default').answer(null);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-out');

    expect((await store.get(scopeOf('default')))?.credential).toBe('rsm1.default.held');
    await app.unmount();
  });

  it('keeps the credential, and shows the sign-in, when the exchange fails on the network', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    app.host.client('default').server.exchange.mockRejectedValue(new Error('socket closed'));

    app.host.client('default').answer(null);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-out');

    expect((await store.get(scopeOf('default')))?.credential).toBe('rsm1.default.held');
    await app.unmount();
  });

  it('asks nothing of the server, and shows the sign-in, for an account with no credential', async () => {
    const app = await mountAccounts({
      sessionResumption: { store: new ObservedSessionResumptionStore() },
    });
    const server = app.host.client('default').server;

    app.host.client('default').answer(null);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-out');

    expect(server.exchange).not.toHaveBeenCalled();
    expect(app.phases).toEqual(['checking', 'signed-out']);
    await app.unmount();
  });

  it('behaves as it always has without a resumption store: the credential is never read or spent', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts();
    const server = app.host.client('default').server;

    app.host.client('default').answer(null);
    await settle();

    expect(app.controller.getSnapshot().phase).toBe('signed-out');
    expect(server.exchange).not.toHaveBeenCalled();
    expect(server.issue).not.toHaveBeenCalled();
    expect((await store.get(scopeOf('default')))?.credential).toBe('rsm1.default.held');
    await app.unmount();
  });
});
