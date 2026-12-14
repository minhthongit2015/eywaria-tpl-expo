/// <reference types="jest" />
import { signInWithPassword } from '@eywaria/eywaria-client';
import {
  APP,
  DEFAULT_KEY,
  ObservedSessionResumptionStore,
  mountAccounts,
  scopeOf,
  settle,
  storeRemembering,
  untilStatus,
  type MountedAccounts,
} from '../fixtures';

const present = (entry: unknown): boolean => entry !== undefined;

/** What the sign-in page does: the password sign-in through the slot's client, naming the install. */
async function signInOnPage(
  app: MountedAccounts,
  slot: string,
  subjectId: string,
  options: { naming: boolean | string },
): Promise<string | undefined> {
  const deviceId =
    typeof options.naming === 'string'
      ? options.naming
      : options.naming
        ? await app.controller.deviceIdOf(slot)
        : undefined;
  const client = app.host.client(slot);
  client.server.signsInAs = subjectId;
  await signInWithPassword(client.client, {
    subjectId,
    password: 'a password',
    clientId: APP,
    ...(deviceId === undefined ? {} : { deviceId }),
  } as never);
  return deviceId;
}

/** The install's device id: settled before the sign-in, named in it, and the one the credential is then issued to. */
describe('NativeAccountsController: the install device id', () => {
  it('is the one the credential is then issued to: sign in, and a family is kept, bound to that device', async () => {
    const store = new ObservedSessionResumptionStore();
    const app = await mountAccounts({ sessionResumption: { store } });
    const server = app.host.client('default').server;
    server.enforcesSessionDevice = true;

    const deviceId = await signInOnPage(app, 'default', 'ann', { naming: true });

    expect(deviceId).toBeDefined();
    const entry = await store.untilEntry(scopeOf('default'), present);
    expect(entry).toEqual({ credential: 'rsm1.default.issued', deviceId, subjectId: 'ann' });
    expect(server.signInDevices).toEqual([deviceId]);
    expect(server.issue).toHaveBeenCalledWith({ deviceId });
    await app.unmount();
  });

  it('is what makes that work: a sign-in that named another install gets no credential from a server that checks', async () => {
    const store = new ObservedSessionResumptionStore();
    const app = await mountAccounts({ sessionResumption: { store } });
    const server = app.host.client('default').server;
    server.enforcesSessionDevice = true;

    await signInOnPage(app, 'default', 'ann', { naming: 'another-install-0123456789abcdef' });
    await settle();

    expect(server.issue).toHaveBeenCalledTimes(1);
    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    expect(app.controller.getSnapshot().statusOf('default')).toBe('signed-in');
    await app.unmount();
  });

  it('is refused like another install by a server that checks, when the sign-in named none', async () => {
    const store = new ObservedSessionResumptionStore();
    const app = await mountAccounts({ sessionResumption: { store } });
    const server = app.host.client('default').server;
    server.enforcesSessionDevice = true;

    await signInOnPage(app, 'default', 'ann', { naming: false });
    await settle();

    expect(server.signInDevices).toEqual([undefined]);
    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    expect(app.controller.getSnapshot().statusOf('default')).toBe('signed-in');
    await app.unmount();
  });

  it('reopens the session after a relaunch, signing in again as the same install', async () => {
    const store = new ObservedSessionResumptionStore();
    const first = await mountAccounts({ sessionResumption: { store } });
    first.host.client('default').server.enforcesSessionDevice = true;
    const deviceId = await signInOnPage(first, 'default', 'ann', { naming: true });
    await store.untilEntry(scopeOf('default'), present);
    await first.unmount();

    const deviceStore = storeRemembering(['default', 'ann']);
    deviceStore.data.set(DEFAULT_KEY, 'default');
    const second = await mountAccounts({ store: deviceStore, sessionResumption: { store } });
    const client = second.host.client('default');
    client.server.resumesAs = 'ann';
    client.answer(null);
    await untilStatus(second.controller, 'default', 'signed-in');

    expect(client.server.signInDevices).toEqual([deviceId]);
    await expect(second.controller.deviceIdOf()).resolves.toBe(deviceId);
    await second.unmount();
  });

  it('survives a sign-out, which removes the credential and ends the family: the next sign-in is the same install', async () => {
    const store = new ObservedSessionResumptionStore();
    const app = await mountAccounts({ sessionResumption: { store } });
    app.host.client('default').server.enforcesSessionDevice = true;
    const deviceId = await signInOnPage(app, 'default', 'ann', { naming: true });
    await store.untilEntry(scopeOf('default'), present);

    await app.controller.signOutAccount('default');

    await expect(store.get(scopeOf('default'))).resolves.toBeUndefined();
    await expect(app.controller.deviceIdOf('default')).resolves.toBe(deviceId);
    await app.unmount();
  });

  it('is one per account: a second account has its own install id and its own family, and the first is left alone', async () => {
    const store = new ObservedSessionResumptionStore();
    const app = await mountAccounts({ sessionResumption: { store } });
    app.host.client('default').server.enforcesSessionDevice = true;
    const first = await signInOnPage(app, 'default', 'ann', { naming: true });
    await store.untilEntry(scopeOf('default'), present);

    const slot = app.controller.addAccount();
    app.host.client(slot).server.enforcesSessionDevice = true;
    const second = await signInOnPage(app, slot, 'ann', { naming: true });

    expect(second).not.toBe(first);
    await store.untilEntry(scopeOf(slot), present);
    expect((await store.get(scopeOf(slot)))?.deviceId).toBe(second);
    expect((await store.get(scopeOf('default')))?.deviceId).toBe(first);
    expect((await store.get(scopeOf('default')))?.credential).toBe('rsm1.default.issued');
    await app.unmount();
  });

  it('is the same for a slot every time it is asked', async () => {
    const store = new ObservedSessionResumptionStore();
    const app = await mountAccounts({ sessionResumption: { store } });
    const once = await app.controller.deviceIdOf('default');
    await expect(app.controller.deviceIdOf('default')).resolves.toBe(once);
    await app.unmount();
  });

  it('is nothing when the app gave no store: a web page signs in exactly as before', async () => {
    const app = await mountAccounts();
    await expect(app.controller.deviceIdOf()).resolves.toBeUndefined();
    await app.unmount();
  });

  it('is nothing when the store cannot settle it', async () => {
    const store = new ObservedSessionResumptionStore();
    store.get = () => Promise.reject(new Error('keychain locked'));
    const app = await mountAccounts({ sessionResumption: { store } });
    await expect(app.controller.deviceIdOf()).resolves.toBeUndefined();
    await app.unmount();
  });
});
