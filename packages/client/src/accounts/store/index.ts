/**
 * Where the remembered accounts survive a relaunch on a device.
 *
 * | Path                           | Owns                                                              |
 * | ------------------------------ | ----------------------------------------------------------------- |
 * | `AsyncKeyValueStore`           | The three calls asked of the device's asynchronous store          |
 * | `AsyncStorageAccountsPortImpl` | The registry's synchronous storage port over that store           |
 */
export type { AsyncKeyValueStore } from './AsyncKeyValueStore';
export { AsyncStorageAccountsPortImpl } from './AsyncStorageAccountsPortImpl';
