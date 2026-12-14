import type { NativeAccountsContextValue } from './NativeAccountsContextValue';

/**
 * Where the accounts are: still opening (the registry is read from the device once), ready, or failed to open.
 * A failure is not an error screen: the app is local-first and goes on without accounts, and the screens that
 * need them say so.
 */
export type NativeAccountsState =
  | { readonly status: 'loading' }
  | { readonly status: 'failed' }
  | ({ readonly status: 'ready' } & NativeAccountsContextValue);
