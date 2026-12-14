import {
  AccountSelfServiceErrorCode,
  changePassword,
  listLinkedIdentities,
  requestEmailChange,
  unlinkIdentity,
  updateAccountProfile,
} from '@eywaria/eywaria-client-core';
import { useMemo } from 'react';
import { DEFAULT_PROFILE_WAIT_MS } from '../hooks/DEFAULT_PROFILE_WAIT_MS';
import { useAccountProfile } from '../hooks/useAccountProfile';
import { describeCurrentPasswordError } from '../kit/account/errors/describeCurrentPasswordError';
import { errorCodeOf } from '../kit/client/errorCodeOf';
import { pathKeepingReturnTo } from '../paths/pathKeepingReturnTo';
import { AccountButton, AccountHeading, AccountNotice, AccountProgress } from '../ui';
import { AccountScreenShell } from './AccountScreenShell';
import { DisplayNameSection } from './profile/DisplayNameSection';
import { EmailSection } from './profile/EmailSection';
import { PasswordSection } from './profile/PasswordSection';
import { SignInMethodsSection } from './profile/SignInMethodsSection';
import { useAccountScreen } from './useAccountScreen';
import { useSocialProviders } from './useSocialProviders';

function ProfileContent() {
  const screen = useAccountScreen();
  const { client, controller, snapshot, labels, describeError } = screen;
  const words = labels.profile;
  const phase = snapshot.phase;
  const state = useAccountProfile(
    client,
    phase === 'signed-in',
    describeError,
    DEFAULT_PROFILE_WAIT_MS,
  );
  const describeCurrentPassword = useMemo(
    () => describeCurrentPasswordError(labels.errors),
    [labels],
  );
  const providers = useSocialProviders(screen);
  const linked = useMemo(
    () => new Set(state.identities.map(({ provider }) => provider)),
    [state.identities],
  );

  if (phase === 'signed-out') {
    return (
      <>
        <AccountHeading>{words.title}</AccountHeading>
        <AccountNotice>{labels.profileSignedOutNotice}</AccountNotice>
        <AccountButton
          label={labels.signIn.submit}
          onPress={() =>
            screen.navigate(pathKeepingReturnTo(screen.pathOf('sign-in'), screen.pathOf('profile')))
          }
        />
      </>
    );
  }
  if (phase === 'checking') {
    return (
      <>
        <AccountHeading>{words.title}</AccountHeading>
        <AccountProgress label={words.loadingProfile} />
      </>
    );
  }
  if (phase === 'unreachable') {
    return (
      <>
        <AccountHeading>{words.title}</AccountHeading>
        <AccountNotice tone="error">{labels.errors.connection}</AccountNotice>
        <AccountButton label={words.retryLoad} onPress={() => void controller.checkSession()} />
      </>
    );
  }
  if (state.loading || state.profile === undefined) {
    return (
      <>
        <AccountHeading>{words.title}</AccountHeading>
        {state.loadError === undefined ? (
          <AccountProgress label={words.loadingProfile} />
        ) : (
          <>
            <AccountNotice tone="error">{state.loadError}</AccountNotice>
            <AccountButton label={words.retryLoad} onPress={state.reload} />
          </>
        )}
      </>
    );
  }

  return (
    <>
      <AccountHeading>{words.title}</AccountHeading>
      <DisplayNameSection
        labels={words}
        displayName={state.profile.displayName}
        describeError={describeError}
        onSave={async (displayName) => {
          state.replaceProfile(await updateAccountProfile(client, { displayName }));
          // The menu and the list of accounts show this name: it is read again for the account.
          void controller.refreshAccountLabel();
        }}
      />
      <EmailSection
        labels={words}
        profile={state.profile}
        describeError={describeCurrentPassword}
        onRequestEmailChange={async ({ newEmail, currentPassword }) => {
          await requestEmailChange(client, { newEmail, currentPassword, ...screen.returnTarget });
          state.refresh();
        }}
      />
      <PasswordSection
        labels={words}
        describeError={describeCurrentPassword}
        onChangePassword={async ({ currentPassword, newPassword }) => {
          await changePassword(client, { currentPassword, newPassword });
        }}
      />
      <SignInMethodsSection
        labels={words}
        identities={state.identities}
        linkProviders={providers.filter((provider) => !linked.has(provider))}
        describeError={describeError}
        isReauthenticationRequired={(error) =>
          errorCodeOf(error) === AccountSelfServiceErrorCode.REAUTHENTICATION_REQUIRED
        }
        onUnlink={async (id) => {
          await unlinkIdentity(client, id);
          state.replaceIdentities(await listLinkedIdentities(client));
        }}
        onLink={(provider, currentPassword) =>
          screen.startSocial('link', provider, currentPassword)
        }
      />
    </>
  );
}

/**
 * The profile screen: the name, the email address (and a change of it), the password and the services linked
 * to the signed-in account. For an account with no session it says so and leads to the sign-in, which brings
 * the person back here.
 */
export function ProfileScreen() {
  return (
    <AccountScreenShell>
      <ProfileContent />
    </AccountScreenShell>
  );
}
