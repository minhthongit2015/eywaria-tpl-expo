import type {
  AsyncKeyValueStore,
  NativeClientHostOptions,
  NativeSessionResumption,
} from '@eywaria-tpl-expo/client';
import type { BrowserClientEnvironment } from '@eywaria/eywaria-client';
import type { PropsWithChildren } from 'react';
import type { NativeAccountsConfig } from './NativeAccountsConfig';

export interface NativeAccountsProviderProps extends PropsWithChildren {
  /** This app's definition, registered once per account's session. */
  readonly definition: NativeClientHostOptions['definition'];
  /** Where the registry of accounts lives on the device: one namespace per app, or two apps would share their accounts. */
  readonly storageNamespace: string;
  /** The device's key-value store (AsyncStorage satisfies it structurally). */
  readonly store: AsyncKeyValueStore;
  /** The server and transport this app dials. */
  readonly environment: BrowserClientEnvironment;
  /** True in a browser page (Expo's web target), false on a device. */
  readonly onBrowserPage: boolean;
  /** What keeps a sign-in across a relaunch; absent where the session cookie does (the web target). */
  readonly sessionResumption?: NativeSessionResumption | undefined;
  readonly config: NativeAccountsConfig;
}
