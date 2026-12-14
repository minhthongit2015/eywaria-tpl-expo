import type { PropsWithChildren } from 'react';
import { AccountScreenFrame } from '../ui';
import { AccountsReady } from './AccountsReady';
import { SlotScope } from './SlotScope';

/** What every account screen stands in: waits for the accounts, restarts for each account, scrolls and keeps the keyboard clear. */
export function AccountScreenShell({ children }: PropsWithChildren) {
  return (
    <AccountsReady>
      <SlotScope>
        <AccountScreenFrame>{children}</AccountScreenFrame>
      </SlotScope>
    </AccountsReady>
  );
}
