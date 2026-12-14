import type { NativeAccountsController, NativeAccountsSnapshot } from '@eywaria-tpl-expo/client';
import type { NativeAccountsConfig } from './NativeAccountsConfig';

/** The accounts of the device, once they are ready: the controller, what it last said, and the app's settings. */
export interface NativeAccountsContextValue {
  readonly controller: NativeAccountsController;
  /** The controller's latest snapshot: a new object whenever anything about any account changed. */
  readonly snapshot: NativeAccountsSnapshot;
  readonly config: NativeAccountsConfig;
}
