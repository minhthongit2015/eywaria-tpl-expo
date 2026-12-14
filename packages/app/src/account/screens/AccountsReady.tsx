import type { PropsWithChildren } from 'react';
import { ACCOUNT_APP_LABELS } from '../labels/ACCOUNT_APP_LABELS';
import { useNativeAccountsState } from '../state/useNativeAccountsState';
import { AccountNotice, AccountProgress, AccountScreenFrame } from '../ui';

/**
 * Draws its children once the accounts of the device are ready, and says why not before: they are still
 * opening, or could not be opened (the rest of the app works without them).
 */
export function AccountsReady({ children }: PropsWithChildren) {
  const state = useNativeAccountsState();
  if (state.status === 'ready') return <>{children}</>;
  const labels = ACCOUNT_APP_LABELS;
  return (
    <AccountScreenFrame>
      {state.status === 'loading' ? (
        <AccountProgress label={labels.checking} />
      ) : (
        <AccountNotice>{labels.unavailable}</AccountNotice>
      )}
    </AccountScreenFrame>
  );
}
