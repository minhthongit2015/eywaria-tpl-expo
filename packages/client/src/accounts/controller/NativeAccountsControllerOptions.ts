import type { AsyncKeyValueStore } from '../store';
import type { NativeClientHost } from '../host';
import type { NativeSessionResumption } from '../resumption';

export interface NativeAccountsControllerOptions {
  /** One client per account slot. */
  readonly host: NativeClientHost;
  /** The application's definition; only its id is read here (the default `clientId` of a saved sign-in). */
  readonly definition: { readonly id: string };
  /**
   * Prefix of the two storage keys - `<namespace>.accounts` and `<namespace>.default-account` - and of each account's
   * saved-sign-in scope. Name it after the application.
   */
  readonly storageNamespace: string;
  /** Where the remembered accounts are kept (AsyncStorage on a device). */
  readonly store: AsyncKeyValueStore;
  /** Left out, accounts are not resumed after a relaunch: each one is signed in again. */
  readonly sessionResumption?: NativeSessionResumption;
}
