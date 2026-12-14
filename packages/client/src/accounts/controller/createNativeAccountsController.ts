import { AsyncStorageAccountsPortImpl } from '../store';
import type { NativeAccountsController } from './NativeAccountsController';
import type { NativeAccountsControllerOptions } from './NativeAccountsControllerOptions';
import { NativeAccountsControllerImpl } from './NativeAccountsControllerImpl';

/**
 * The accounts controller of an app: reads the remembered accounts from `options.store` once, then holds them in memory.
 * Resolves with the controller already showing the stored default account's client.
 */
export async function createNativeAccountsController(
  options: NativeAccountsControllerOptions,
): Promise<NativeAccountsController> {
  const port = await AsyncStorageAccountsPortImpl.open(options.store, options.storageNamespace);
  return new NativeAccountsControllerImpl(options, port);
}
