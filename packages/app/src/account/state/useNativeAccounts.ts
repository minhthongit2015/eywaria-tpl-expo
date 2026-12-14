import type { NativeAccountsContextValue } from './NativeAccountsContextValue';
import { useNativeAccountsState } from './useNativeAccountsState';

/**
 * The accounts of the device: the controller (switch, add, sign out, forget) and its snapshot (every remembered
 * account, which one is active, which is the default, whether each is signed in). The counterpart of the web
 * kit's `useBrowserAccounts`. It throws while the accounts are not ready, so it is called by a component that
 * is drawn only then: a screen, through `AccountsReady`, or the menu.
 */
export function useNativeAccounts(): NativeAccountsContextValue {
  const state = useNativeAccountsState();
  if (state.status !== 'ready') {
    throw new Error('The accounts are not ready: draw this component inside AccountsReady.');
  }
  return state;
}
