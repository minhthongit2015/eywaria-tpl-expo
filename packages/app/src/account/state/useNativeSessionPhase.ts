import type { NativeSessionPhase } from '@eywaria-tpl-expo/client';
import { useNativeAccountsState } from './useNativeAccountsState';

/**
 * Where the active account's session stands: `checking`, `unreachable`, `signed-in` or `signed-out`. The
 * counterpart of the web kit's `useSessionPhase`. While the accounts are still opening it reads `checking`,
 * and when they could not be opened `unreachable`: in neither is anybody told they are signed out.
 */
export function useNativeSessionPhase(): NativeSessionPhase {
  const state = useNativeAccountsState();
  if (state.status === 'loading') return 'checking';
  if (state.status === 'failed') return 'unreachable';
  return state.snapshot.phase;
}
