import { useContext } from 'react';
import { NativeAccountsContext } from './NativeAccountsContext';
import type { NativeAccountsState } from './NativeAccountsState';

/** Where the accounts are: loading, ready or failed. For what must draw something in each case (the header entry, a screen). */
export function useNativeAccountsState(): NativeAccountsState {
  const state = useContext(NativeAccountsContext);
  if (state === undefined) {
    throw new Error(
      'The accounts are read outside NativeAccountsProvider: mount NativeAccountApp above them.',
    );
  }
  return state;
}
