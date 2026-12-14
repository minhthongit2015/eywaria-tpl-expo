import {
  completePasswordRecovery,
  readTokenFromLocationFragment,
} from '@eywaria/eywaria-client-core';
import { useState } from 'react';
import { useRecoveryLink } from '../hooks/useRecoveryLink';
import { useSubmission } from '../hooks/useSubmission';
import { useLinkFragment } from '../link/useLinkFragment';
import { ACCOUNT_PASSWORD_MAX_LENGTH } from '../kit/prebuilt/auth/password/ACCOUNT_PASSWORD_MAX_LENGTH';
import { ACCOUNT_PASSWORD_MIN_LENGTH } from '../kit/prebuilt/auth/password/ACCOUNT_PASSWORD_MIN_LENGTH';
import { passwordProblemOf } from '../kit/prebuilt/auth/validation/passwordProblemOf';
import {
  AccountBody,
  AccountButton,
  AccountHeading,
  AccountNotice,
  AccountProgress,
  ErrorSummary,
  PasswordField,
  PasswordHint,
} from '../ui';
import { AccountScreenShell } from './AccountScreenShell';
import { useAccountScreen } from './useAccountScreen';

function ResetPasswordContent() {
  const screen = useAccountScreen();
  const { client, snapshot, labels, describeError } = screen;
  const words = labels.resetPassword;
  const link = useLinkFragment();
  const recovery = useRecoveryLink(
    client,
    readTokenFromLocationFragment(link.fragment),
    link.resolved,
  );
  const [newPassword, setNewPassword] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const [changed, setChanged] = useState(false);
  const submission = useSubmission(describeError);
  const signIn = (
    <AccountButton label={words.signIn} onPress={() => screen.navigate(screen.pathOf('sign-in'))} />
  );

  if (changed) {
    return (
      <>
        <AccountHeading>{words.changedTitle}</AccountHeading>
        <AccountNotice>{words.changed}</AccountNotice>
        {signIn}
      </>
    );
  }
  if (recovery.phase === 'checking') {
    return (
      <>
        <AccountHeading>{words.checkingTitle}</AccountHeading>
        {snapshot.active.connectionLost ? (
          <AccountNotice>{words.connectionLost}</AccountNotice>
        ) : null}
        <AccountProgress label={words.checking} />
      </>
    );
  }
  if (recovery.phase === 'invalid') {
    return (
      <>
        <AccountHeading>{words.invalidTitle}</AccountHeading>
        <AccountBody>{words.invalid}</AccountBody>
        <AccountButton
          label={words.getNewLink}
          onPress={() => screen.navigate(screen.pathOf('forgot-password'))}
        />
      </>
    );
  }
  if (recovery.phase === 'unavailable') {
    return (
      <>
        <AccountHeading>{words.unavailableTitle}</AccountHeading>
        <AccountBody>{words.unavailable}</AccountBody>
        <AccountButton label={words.retry} onPress={recovery.retry} />
      </>
    );
  }

  const submit = (): void => {
    const found = passwordProblemOf(newPassword);
    const message =
      found === 'empty'
        ? words.passwordEmpty
        : found === 'short'
          ? words.passwordShort(ACCOUNT_PASSWORD_MIN_LENGTH)
          : found === 'long'
            ? words.passwordLong(ACCOUNT_PASSWORD_MAX_LENGTH)
            : undefined;
    setProblem(message);
    const token = recovery.token;
    if (message !== undefined || token === undefined) return;
    void submission
      .run(async () => {
        await completePasswordRecovery(client, { token, newPassword });
      })
      .then((done) => {
        if (done) {
          setNewPassword('');
          setChanged(true);
        }
      });
  };

  return (
    <>
      <AccountHeading>{words.title}</AccountHeading>
      <AccountBody>
        {recovery.maskedEmail === undefined
          ? words.forYourAccount
          : words.forAccount(recovery.maskedEmail)}
      </AccountBody>
      <ErrorSummary
        labels={words.errorSummary}
        fieldErrors={problem === undefined ? [] : [problem]}
        failure={submission.failure}
      />
      <PasswordField
        label={words.newPassword}
        toggleLabels={words.passwordField}
        value={newPassword}
        onChangeText={setNewPassword}
        error={problem}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        editable={!submission.busy}
        hint={<PasswordHint value={newPassword} labels={words.passwordHint} />}
      />
      <AccountButton
        label={submission.busy ? words.submitting : words.submit}
        busy={submission.busy}
        onPress={submit}
      />
    </>
  );
}

/** The screen a reset link opens: it asks the server whether the link is good before it shows the form for a new password. */
export function ResetPasswordScreen() {
  return (
    <AccountScreenShell>
      <ResetPasswordContent />
    </AccountScreenShell>
  );
}
