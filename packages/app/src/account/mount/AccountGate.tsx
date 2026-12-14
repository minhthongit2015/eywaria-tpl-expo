import { usePathname, useRouter, type Href } from 'expo-router';
import { useEffect, type PropsWithChildren } from 'react';
import { accountPageOf } from '../kit/account/paths/accountPageOf';
import { ACCOUNT_APP_LABELS } from '../labels/ACCOUNT_APP_LABELS';
import { signInHrefFrom } from '../paths/signInHrefFrom';
import { useNativeAccountsState } from '../state/useNativeAccountsState';
import { AccountButton, AccountNotice, AccountProgress, AccountScreenFrame } from '../ui';
import { accountGateOf } from './accountGateOf';

export interface AccountGateProps extends PropsWithChildren {
  readonly sessionRequired: boolean;
  /** The words shown while the first session check is pending; the binding's own when absent. */
  readonly checkingLabel: string | undefined;
}

/** Holds the app's screens back or lets them through, by `accountGateOf`. A signed-out person of an app that needs an account is sent to the sign-in. */
export function AccountGate({ sessionRequired, checkingLabel, children }: AccountGateProps) {
  const state = useNativeAccountsState();
  const pathname = usePathname();
  const router = useRouter();
  const decision = accountGateOf({
    sessionRequired,
    onAccountScreen: accountPageOf(pathname) !== undefined,
    accounts: state.status,
    phase: state.status === 'ready' ? state.snapshot.phase : 'checking',
  });

  useEffect(() => {
    if (decision === 'sign-in') router.replace(signInHrefFrom(pathname) as Href);
  }, [decision, pathname, router]);

  if (decision === 'children') return <>{children}</>;
  const labels = state.status === 'ready' ? state.config.labels.app : ACCOUNT_APP_LABELS;
  return (
    <AccountScreenFrame>
      {decision === 'unreachable' ? (
        <>
          <AccountNotice tone="error">{labels.unreachable}</AccountNotice>
          {state.status === 'ready' ? (
            <AccountButton
              label={labels.retry}
              onPress={() => void state.controller.checkSession()}
            />
          ) : null}
        </>
      ) : (
        <AccountProgress label={checkingLabel ?? labels.checking} />
      )}
    </AccountScreenFrame>
  );
}
