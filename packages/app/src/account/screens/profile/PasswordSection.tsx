import { useState } from 'react';
import { useSubmission } from '../../hooks/useSubmission';
import { ACCOUNT_PASSWORD_MAX_LENGTH } from '../../kit/prebuilt/auth/password/ACCOUNT_PASSWORD_MAX_LENGTH';
import { ACCOUNT_PASSWORD_MIN_LENGTH } from '../../kit/prebuilt/auth/password/ACCOUNT_PASSWORD_MIN_LENGTH';
import type { ProfilePageLabels } from '../../kit/prebuilt/auth/profile/ProfilePageLabels';
import { passwordProblemOf } from '../../kit/prebuilt/auth/validation/passwordProblemOf';
import {
  AccountButton,
  AccountHeading,
  AccountNotice,
  ErrorSummary,
  PasswordField,
  PasswordHint,
} from '../../ui';

export interface PasswordSectionProps {
  readonly labels: ProfilePageLabels;
  readonly onChangePassword: (input: {
    readonly currentPassword: string;
    readonly newPassword: string;
  }) => Promise<void>;
  /** The sentence for a failure; a wrong current password has its own. */
  readonly describeError: (error: unknown) => string;
}

/** Choosing a new password while signed in, which asks for the current one. */
export function PasswordSection({ labels, onChangePassword, describeError }: PasswordSectionProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [problems, setProblems] = useState<Readonly<Record<string, string>>>({});
  const [changed, setChanged] = useState(false);
  const submission = useSubmission(describeError);

  const submit = (): void => {
    const found: Record<string, string> = {};
    if (currentPassword.length === 0) found.currentPassword = labels.currentPasswordEmpty;
    const problem = passwordProblemOf(newPassword);
    if (problem === 'empty') found.newPassword = labels.newPasswordEmpty;
    else if (problem === 'short')
      found.newPassword = labels.newPasswordShort(ACCOUNT_PASSWORD_MIN_LENGTH);
    else if (problem === 'long')
      found.newPassword = labels.newPasswordLong(ACCOUNT_PASSWORD_MAX_LENGTH);
    setProblems(found);
    setChanged(false);
    if (Object.keys(found).length > 0) return;
    void submission
      .run(() => onChangePassword({ currentPassword, newPassword }))
      .then((done) => {
        if (done) {
          setCurrentPassword('');
          setNewPassword('');
          setChanged(true);
        }
      });
  };

  return (
    <>
      <AccountHeading level="section">{labels.passwordHeading}</AccountHeading>
      <ErrorSummary
        labels={labels.errorSummary}
        fieldErrors={Object.values(problems)}
        failure={submission.failure}
      />
      <PasswordField
        label={labels.currentPassword}
        toggleLabels={labels.passwordField}
        value={currentPassword}
        onChangeText={setCurrentPassword}
        error={problems.currentPassword}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="next"
        editable={!submission.busy}
      />
      <PasswordField
        label={labels.newPassword}
        toggleLabels={labels.passwordField}
        value={newPassword}
        onChangeText={setNewPassword}
        error={problems.newPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        editable={!submission.busy}
        hint={<PasswordHint value={newPassword} labels={labels.passwordHint} />}
      />
      <AccountButton
        label={submission.busy ? labels.changingPassword : labels.changePassword}
        busy={submission.busy}
        onPress={submit}
      />
      {changed ? <AccountNotice>{labels.passwordChanged}</AccountNotice> : null}
    </>
  );
}
