import { registerAccount, resendVerification } from '@eywaria/eywaria-client-core';
import { useState } from 'react';
import { useRegistrationAvailability } from '../hooks/useRegistrationAvailability';
import { useSubmission } from '../hooks/useSubmission';
import {
  DISPLAY_NAME_MAX_LENGTH,
  displayNameProblemOf,
} from '../kit/prebuilt/auth/validation/displayNameProblemOf';
import { emailProblemOf } from '../kit/prebuilt/auth/validation/emailProblemOf';
import { passwordProblemOf } from '../kit/prebuilt/auth/validation/passwordProblemOf';
import { ACCOUNT_PASSWORD_MAX_LENGTH } from '../kit/prebuilt/auth/password/ACCOUNT_PASSWORD_MAX_LENGTH';
import { ACCOUNT_PASSWORD_MIN_LENGTH } from '../kit/prebuilt/auth/password/ACCOUNT_PASSWORD_MIN_LENGTH';
import {
  AccountBody,
  AccountButton,
  AccountField,
  AccountHeading,
  AccountNotice,
  AccountProgress,
  ErrorSummary,
  PasswordField,
  PasswordHint,
  ResendControl,
  SocialButtons,
} from '../ui';
import { AccountScreenShell } from './AccountScreenShell';
import { useAccountScreen } from './useAccountScreen';
import { useSocialProviders } from './useSocialProviders';

function RegisterContent() {
  const screen = useAccountScreen();
  const { client, snapshot, labels, config, describeError, returnTarget } = screen;
  const words = labels.register;
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problems, setProblems] = useState<Readonly<Record<string, string>>>({});
  const [sentTo, setSentTo] = useState<string | undefined>(undefined);
  const [socialFailure, setSocialFailure] = useState<string | undefined>(undefined);
  const submission = useSubmission(describeError);
  const availability = useRegistrationAvailability(client, config.clientId);
  const providers = useSocialProviders(screen);
  const signInLink = (
    <>
      <AccountBody>{words.signInPrompt}</AccountBody>
      <AccountButton
        variant="link"
        label={words.signIn}
        onPress={() => screen.navigate(screen.pathKeepingReturnTo('sign-in'))}
      />
    </>
  );

  if (sentTo !== undefined) {
    return (
      <>
        <AccountHeading>{words.sentTitle}</AccountHeading>
        <AccountNotice>{words.sent(sentTo)}</AccountNotice>
        <ResendControl
          labels={words.resend}
          onResend={async () => {
            await resendVerification(client, { email: sentTo, ...returnTarget });
          }}
        />
        {signInLink}
      </>
    );
  }

  if (availability.phase === 'checking') {
    return (
      <>
        <AccountHeading>{words.title}</AccountHeading>
        <AccountProgress label={words.checking} />
      </>
    );
  }
  if (availability.phase === 'closed') {
    return (
      <>
        <AccountHeading>{words.closedTitle}</AccountHeading>
        <AccountBody>{words.closed}</AccountBody>
        {signInLink}
      </>
    );
  }
  if (availability.phase === 'unavailable') {
    return (
      <>
        <AccountHeading>{words.unavailableTitle}</AccountHeading>
        <AccountBody>{words.unavailable}</AccountBody>
        <AccountButton label={words.retry} onPress={availability.retry} />
      </>
    );
  }

  const submit = (): void => {
    const name = displayName.trim();
    const address = email.trim();
    const found: Record<string, string> = {};
    const nameProblem = displayNameProblemOf(name);
    if (nameProblem === 'empty') found.displayName = words.displayNameEmpty;
    else if (nameProblem === 'long')
      found.displayName = words.displayNameLong(DISPLAY_NAME_MAX_LENGTH);
    const emailProblem = emailProblemOf(address);
    if (emailProblem === 'empty') found.email = words.emailEmpty;
    else if (emailProblem === 'shape') found.email = words.emailShape;
    const passwordProblem = passwordProblemOf(password);
    if (passwordProblem === 'empty') found.password = words.passwordEmpty;
    else if (passwordProblem === 'short')
      found.password = words.passwordShort(ACCOUNT_PASSWORD_MIN_LENGTH);
    else if (passwordProblem === 'long')
      found.password = words.passwordLong(ACCOUNT_PASSWORD_MAX_LENGTH);
    setProblems(found);
    if (Object.keys(found).length > 0) return;
    void submission
      .run(async () => {
        await registerAccount(client, {
          email: address,
          password,
          displayName: name,
          ...returnTarget,
        });
      })
      .then((registered) => {
        if (registered) {
          // Neither the address nor the password stays on the screen once the request is made.
          setPassword('');
          setSentTo(address);
        }
      });
  };

  return (
    <>
      <AccountHeading>{words.title}</AccountHeading>
      <AccountBody>{words.subtitle}</AccountBody>
      {snapshot.active.connectionLost ? (
        <AccountNotice>{words.connectionLost}</AccountNotice>
      ) : null}
      <ErrorSummary
        labels={words.errorSummary}
        fieldErrors={Object.values(problems)}
        failure={submission.failure ?? socialFailure}
      />
      <AccountField
        label={words.displayName}
        value={displayName}
        onChangeText={setDisplayName}
        error={problems.displayName}
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        editable={!submission.busy}
      />
      <AccountField
        label={words.email}
        value={email}
        onChangeText={setEmail}
        error={problems.email}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        returnKeyType="next"
        editable={!submission.busy}
      />
      <PasswordField
        label={words.password}
        toggleLabels={words.passwordField}
        value={password}
        onChangeText={setPassword}
        error={problems.password}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        editable={!submission.busy}
        hint={<PasswordHint value={password} labels={words.passwordHint} />}
      />
      <AccountButton
        label={submission.busy ? words.submitting : words.submit}
        busy={submission.busy}
        onPress={submit}
      />
      <SocialButtons
        providers={providers}
        intent="register"
        labels={words.social}
        disabled={submission.busy}
        onChoose={(provider) => {
          setSocialFailure(undefined);
          return screen.startSocial('register', provider);
        }}
        onError={(error) => setSocialFailure(describeError(error))}
      />
      {signInLink}
    </>
  );
}

/**
 * The registration screen: name, email address and password, once the server says this app takes new people.
 * It sends a mail with a link to finish and says so without saying whether the address was already in use.
 */
export function RegisterScreen() {
  return (
    <AccountScreenShell>
      <RegisterContent />
    </AccountScreenShell>
  );
}
