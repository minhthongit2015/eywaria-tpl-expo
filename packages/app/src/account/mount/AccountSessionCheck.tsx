import { useEffect } from 'react';
import { useNativeAccountsState } from '../state/useNativeAccountsState';

/**
 * Asks the server about the active account's session once when the accounts are ready and again when the active
 * account changes: what `useSessionPhase` does on mount in the web kit. Draws nothing.
 */
export function AccountSessionCheck() {
  const state = useNativeAccountsState();
  const controller = state.status === 'ready' ? state.controller : undefined;
  const activeSlot = state.status === 'ready' ? state.snapshot.activeSlot : undefined;
  useEffect(() => {
    if (controller !== undefined) void controller.checkSession();
  }, [controller, activeSlot]);
  return null;
}
