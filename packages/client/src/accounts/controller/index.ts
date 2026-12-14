/**
 * The set of accounts on a device, and the client of the one the app acts as.
 *
 * | Path                              | Owns                                                              |
 * | --------------------------------- | ----------------------------------------------------------------- |
 * | `NativeAccountsSnapshot`          | The state at one moment                                           |
 * | `NativeAccountsController`        | What an app reads and does                                        |
 * | `NativeAccountsControllerOptions` | What it is built from                                             |
 * | `NativeAccountsControllerImpl`    | The state machine over the registry, the host and the resumption  |
 * | `createNativeAccountsController`  | A controller over a device store, ready to subscribe to           |
 */
export type { NativeAccountsController } from './NativeAccountsController';
export type { NativeAccountsControllerOptions } from './NativeAccountsControllerOptions';
export { NativeAccountsControllerImpl } from './NativeAccountsControllerImpl';
export type { NativeAccountsSnapshot } from './NativeAccountsSnapshot';
export { createNativeAccountsController } from './createNativeAccountsController';
