import type { MountedAccounts } from './MountedAccounts';
import type { ObservedSessionResumptionStore } from './ObservedSessionResumptionStore';
import { DEFAULT_KEY } from './DEFAULT_KEY';
import { mountAccounts } from './mountAccounts';
import { storeRemembering } from './storeRemembering';
import { untilStatus } from './untilStatus';

/**
 * Two remembered accounts, `default` (ann) and `slot-b` (bob), each with a saved sign-in in `store`, both resumed one after the
 * other as the app shows them, and the app back on `default`.
 */
export async function mountTwoResumed(
  store: ObservedSessionResumptionStore,
  open: { readonly clientId?: string } = {},
): Promise<MountedAccounts> {
  const deviceStore = storeRemembering(['default', 'ann'], ['slot-b', 'bob']);
  deviceStore.data.set(DEFAULT_KEY, 'default');
  const app = await mountAccounts({
    store: deviceStore,
    sessionResumption: { store, ...open },
  });
  app.host.client('default').server.resumesAs = 'ann';
  app.host.client('slot-b').server.resumesAs = 'bob';
  app.host.client('default').answer(null);
  await untilStatus(app.controller, 'default', 'signed-in');
  app.controller.switchAccount('slot-b');
  app.host.client('slot-b').answer(null);
  await untilStatus(app.controller, 'slot-b', 'signed-in');
  app.controller.switchAccount('default');
  return app;
}
