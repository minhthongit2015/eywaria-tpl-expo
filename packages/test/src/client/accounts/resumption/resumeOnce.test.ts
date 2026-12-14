/// <reference types="jest" />
import { SessionResumptionErrorCode } from '@eywaria/eywaria-client';
import {
  DEFAULT_KEY,
  TENANT,
  mountAccounts,
  refusalWith,
  scopeOf,
  settle,
  storeHolding,
  storeRemembering,
  untilSnapshot,
  untilStatus,
} from '../fixtures';

/** How often a saved sign-in is spent: once per signed-out episode, never in the background, never over a live session. */
describe('NativeAccountsController: how often a saved sign-in is spent', () => {
  it('spends it once while the exchange is in flight, however often the app switches accounts and back', async () => {
    const store = await storeHolding('default');
    const deviceStore = storeRemembering(['default', 'ann'], ['slot-b', 'bob']);
    deviceStore.data.set(DEFAULT_KEY, 'default');
    const app = await mountAccounts({ store: deviceStore, sessionResumption: { store } });
    const server = app.host.client('default').server;
    let answer: (value: unknown) => void = () => undefined;
    let asked: () => void = () => undefined;
    const exchangeAsked = new Promise<void>((resolve) => {
      asked = resolve;
    });
    server.exchange.mockImplementation(
      () =>
        new Promise((resolve) => {
          answer = resolve;
          asked();
        }),
    );
    server.resumesAs = 'ann';

    app.host.client('default').answer(null);
    await exchangeAsked;
    expect(server.exchange).toHaveBeenCalledTimes(1);
    app.controller.switchAccount('slot-b');
    app.controller.switchAccount('default');
    await settle();
    expect(server.exchange).toHaveBeenCalledTimes(1);

    answer({
      schemaVersion: 1,
      credential: 'rsm1.default.next',
      ticket: 'ticket-default',
      ticketExpiresAt: 1,
      idleExpiresAt: 2,
      absoluteExpiresAt: 3,
      tenant: TENANT,
    });
    await untilStatus(app.controller, 'default', 'signed-in');
    expect(server.exchange).toHaveBeenCalledTimes(1);
    await app.unmount();
  });

  it('does not try a refused credential again in the same start', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    const server = app.host.client('default').server;
    server.exchange.mockRejectedValue(refusalWith(SessionResumptionErrorCode.TOO_MANY_ATTEMPTS));

    app.host.client('default').answer(null);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-out');
    app.controller.addAccount();
    app.controller.switchAccount('default');
    app.host.client('default').answer(null);
    await settle();

    expect(server.exchange).toHaveBeenCalledTimes(1);
    await app.unmount();
  });

  it("spends the other account's credential only when that account is shown, and never the first one for it", async () => {
    const store = await storeHolding('default', 'slot-b');
    const deviceStore = storeRemembering(['default', 'ann'], ['slot-b', 'bob']);
    deviceStore.data.set(DEFAULT_KEY, 'default');
    const app = await mountAccounts({ store: deviceStore, sessionResumption: { store } });
    const first = app.host.client('default');
    const second = app.host.client('slot-b');
    first.server.resumesAs = 'ann';
    second.server.resumesAs = 'bob';

    first.answer(null);
    await untilStatus(app.controller, 'default', 'signed-in');
    expect(second.server.exchange).not.toHaveBeenCalled();

    app.controller.switchAccount('slot-b');
    second.answer(null);
    await untilStatus(app.controller, 'slot-b', 'signed-in');

    expect(second.server.exchange.mock.calls[0]?.[0]).toMatchObject({
      credential: 'rsm1.slot-b.held',
    });
    expect(first.server.exchange).toHaveBeenCalledTimes(1);
    expect((await store.get(scopeOf('default')))?.credential).toBe('rsm1.default.next');
    await app.unmount();
  });

  it('gives a session that ends later in the same start its own attempt, and no sign-in meanwhile', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    const client = app.host.client('default');
    client.server.resumesAs = 'ann';
    client.answer(null);
    await untilStatus(app.controller, 'default', 'signed-in');
    await settle();

    client.answer(null);
    expect(app.controller.getSnapshot().phase).toBe('checking');
    await untilStatus(app.controller, 'default', 'signed-in');
    expect(client.server.exchange).toHaveBeenCalledTimes(2);

    expect(app.phases).not.toContain('signed-out');
    await app.unmount();
  });

  it('tries a slot again once it has been closed and opened anew', async () => {
    const store = await storeHolding('default');
    const app = await mountAccounts({ sessionResumption: { store } });
    app.host.client('default').server.exchange.mockRejectedValue(new Error('offline'));
    app.host.client('default').answer(null);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-out');

    await app.controller.forgetActiveAccount();
    const fresh = app.host.client('default');
    fresh.answer(null);
    await untilSnapshot(app.controller, (snapshot) => snapshot.phase === 'signed-out');

    expect(fresh.server.exchange).not.toHaveBeenCalled();
    await app.unmount();
  });
});
