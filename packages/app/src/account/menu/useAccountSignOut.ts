import type { NativeAccountsController } from '@eywaria-tpl-expo/client';
import { AccountSignOutFailure } from '@eywaria/eywaria-client';
import { useCallback, useRef, useState } from 'react';
import type { AccountMenuLabels } from '../labels/AccountMenuLabels';
import type { AccountMenuAttempt } from './AccountMenuAttempt';
import type { AccountSignOut } from './AccountSignOut';

/**
 * Signs out of the active account, or of all of them, one at a time. A sign-out that cannot reach the server
 * says so and forgets nothing until it succeeds, so "Retry" is the same call.
 */
export function useAccountSignOut(
  controller: NativeAccountsController,
  labels: AccountMenuLabels,
  onSignedOut: () => void,
): AccountSignOut {
  const [busy, setBusy] = useState<AccountMenuAttempt | undefined>(undefined);
  const [failed, setFailed] = useState<
    { attempt: AccountMenuAttempt; message: string } | undefined
  >(undefined);
  const running = useRef(false);

  const run = useCallback(
    async (attempt: AccountMenuAttempt): Promise<void> => {
      if (running.current) return;
      running.current = true;
      setFailed(undefined);
      setBusy(attempt);
      try {
        await (attempt === 'one' ? controller.signOutAccount() : controller.signOutAllAccounts());
        onSignedOut();
      } catch (error) {
        setFailed({
          attempt,
          message:
            error instanceof AccountSignOutFailure
              ? labels.signOutAllFailed(error.failedSlots.length)
              : labels.signOutFailed,
        });
      } finally {
        running.current = false;
        setBusy(undefined);
      }
    },
    [controller, labels, onSignedOut],
  );

  return {
    busy,
    failure: failed?.message,
    run,
    retry: () => {
      if (failed) void run(failed.attempt);
    },
    dismiss: () => setFailed(undefined),
  };
}
