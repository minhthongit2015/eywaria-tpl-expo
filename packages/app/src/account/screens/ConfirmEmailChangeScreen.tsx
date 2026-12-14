import { readTokenFromLocationFragment } from '@eywaria/eywaria-client-core';
import { useLinkVerification } from '../hooks/useLinkVerification';
import { useLinkFragment } from '../link/useLinkFragment';
import { AccountBody, AccountButton, AccountHeading, AccountNotice, AccountProgress } from '../ui';
import { AccountScreenShell } from './AccountScreenShell';
import { useAccountScreen } from './useAccountScreen';

function ConfirmEmailChangeContent() {
  const screen = useAccountScreen();
  const { client, snapshot, labels } = screen;
  const words = labels.confirmEmailChange;
  const link = useLinkFragment();
  const confirmation = useLinkVerification(
    client,
    readTokenFromLocationFragment(link.fragment),
    link.resolved,
  );

  return (
    <>
      <AccountHeading>{words.title}</AccountHeading>
      {confirmation.phase === 'checking' && snapshot.active.connectionLost ? (
        <AccountNotice>{words.connectionLost}</AccountNotice>
      ) : null}
      {confirmation.phase === 'checking' ? <AccountProgress label={words.checking} /> : null}
      {confirmation.phase === 'verified' ? (
        <>
          <AccountBody tone="strong">
            {confirmation.email === undefined
              ? words.confirmedWithoutEmail
              : words.confirmed(confirmation.email)}
          </AccountBody>
          <AccountButton
            label={words.profileLink}
            onPress={() => screen.navigate(screen.pathOf('profile'))}
          />
        </>
      ) : null}
      {confirmation.phase === 'invalid' ? (
        <>
          <AccountBody>{words.invalid}</AccountBody>
          <AccountButton
            label={words.signInLink}
            onPress={() => screen.navigate(screen.pathKeepingReturnTo('sign-in'))}
          />
        </>
      ) : null}
      {confirmation.phase === 'unavailable' ? (
        <>
          <AccountBody>{words.unavailable}</AccountBody>
          <AccountButton label={words.retry} onPress={confirmation.retry} />
        </>
      ) : null}
    </>
  );
}

/** The screen the link in the mail to a new address opens: it confirms the change, then leads to the profile. */
export function ConfirmEmailChangeScreen() {
  return (
    <AccountScreenShell>
      <ConfirmEmailChangeContent />
    </AccountScreenShell>
  );
}
