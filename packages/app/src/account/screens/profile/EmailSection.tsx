import type { AccountProfile } from '@eywaria/eywaria-client-core';
import { useState } from 'react';
import { useSubmission } from '../../hooks/useSubmission';
import type { ProfilePageLabels } from '../../kit/prebuilt/auth/profile/ProfilePageLabels';
import { emailProblemOf } from '../../kit/prebuilt/auth/validation/emailProblemOf';
import {
  AccountBody,
  AccountButton,
  AccountField,
  AccountHeading,
  AccountNotice,
  ErrorSummary,
  PasswordField,
} from '../../ui';

export interface EmailSectionProps {
  readonly labels: ProfilePageLabels;
  readonly profile: AccountProfile;
  readonly onRequestEmailChange: (input: {
    readonly newEmail: string;
    readonly currentPassword: string;
  }) => Promise<void>;
  /** The sentence for a failure; a wrong current password has its own. */
  readonly describeError: (error: unknown) => string;
}

/** The address of the account: whether it is verified, a change waiting for its link, and asking for a change (which needs the current password). */
export function EmailSection({
  labels,
  profile,
  onRequestEmailChange,
  describeError,
}: EmailSectionProps) {
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [problems, setProblems] = useState<Readonly<Record<string, string>>>({});
  const [sent, setSent] = useState(false);
  const submission = useSubmission(describeError);

  const submit = (): void => {
    const address = newEmail.trim();
    const found: Record<string, string> = {};
    const emailProblem = emailProblemOf(address);
    if (emailProblem === 'empty') found.newEmail = labels.emailEmpty;
    else if (emailProblem === 'shape') found.newEmail = labels.emailShape;
    if (currentPassword.length === 0) found.currentPassword = labels.currentPasswordEmpty;
    setProblems(found);
    if (Object.keys(found).length > 0) return;
    void submission
      .run(() => onRequestEmailChange({ newEmail: address, currentPassword }))
      .then((requested) => {
        if (requested) {
          // Neither the new address nor the password stays on the screen once the request is sent.
          setNewEmail('');
          setCurrentPassword('');
          setSent(true);
        }
      });
  };

  return (
    <>
      <AccountHeading level="section">{labels.emailHeading}</AccountHeading>
      <AccountBody>{labels.currentEmail}</AccountBody>
      <AccountBody tone="strong">{profile.email ?? labels.noEmail}</AccountBody>
      {profile.email === undefined ? null : (
        <AccountBody>
          {profile.emailVerified ? labels.emailVerified : labels.emailNotVerified}
        </AccountBody>
      )}
      {profile.pendingEmail === undefined ? null : (
        <AccountNotice>{labels.emailPending(profile.pendingEmail)}</AccountNotice>
      )}
      {sent ? (
        <>
          <AccountNotice>{labels.emailChangeSent}</AccountNotice>
          <AccountButton
            variant="link"
            label={labels.changeEmailAgain}
            onPress={() => setSent(false)}
          />
        </>
      ) : (
        <>
          <ErrorSummary
            labels={labels.errorSummary}
            fieldErrors={Object.values(problems)}
            failure={submission.failure}
          />
          <AccountField
            label={labels.newEmail}
            value={newEmail}
            onChangeText={setNewEmail}
            error={problems.newEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            returnKeyType="next"
            editable={!submission.busy}
          />
          <PasswordField
            label={labels.currentPassword}
            toggleLabels={labels.passwordField}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            error={problems.currentPassword}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
            editable={!submission.busy}
          />
          <AccountButton
            label={submission.busy ? labels.changingEmail : labels.changeEmail}
            busy={submission.busy}
            onPress={submit}
          />
        </>
      )}
    </>
  );
}
