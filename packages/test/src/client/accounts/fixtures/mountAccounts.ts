import { createNativeAccountsController, type NativeSessionPhase } from '@eywaria-tpl-expo/client';
import { NAMESPACE } from './NAMESPACE';
import type { MountAccountsOptions } from './MountAccountsOptions';
import type { MountedAccounts } from './MountedAccounts';
import { createFakeClientHost } from './createFakeClientHost';
import { createMemoryKeyValueStore } from './createMemoryKeyValueStore';

/** The controller over a fake host and a device store, with a recorder of the phases the gate would show. */
export async function mountAccounts(options: MountAccountsOptions = {}): Promise<MountedAccounts> {
  const host = options.host ?? createFakeClientHost();
  const store = options.store ?? createMemoryKeyValueStore();
  const controller = await createNativeAccountsController({
    host,
    definition: host.definition,
    storageNamespace: NAMESPACE,
    store,
    ...(options.sessionResumption === undefined
      ? {}
      : { sessionResumption: options.sessionResumption }),
  });
  const phases: NativeSessionPhase[] = [controller.getSnapshot().phase];
  let count = 0;
  const unsubscribe = controller.subscribe(() => {
    count += 1;
    const { phase } = controller.getSnapshot();
    if (phases.at(-1) !== phase) phases.push(phase);
  });
  return {
    controller,
    host,
    store,
    phases,
    published: () => count,
    unmount: async () => {
      unsubscribe();
      await controller.dispose();
    },
  };
}
