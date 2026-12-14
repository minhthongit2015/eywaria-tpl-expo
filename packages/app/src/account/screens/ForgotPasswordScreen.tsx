import { beginPasswordRecovery } from '@eywaria/eywaria-client-core';
import { useState } from 'react';
import { useSubmission } from '../hooks/useSubmission';
import { emailProblemOf } from '../kit/prebuilt/auth/validation/emailProblemOf';
import {
  AccountBody,
  AccountButton,
  AccountField,
  AccountHeading,
  AccountNotice,
  ErrorSummary,
  ResendControl,
} from '../ui';
import { AccountScreenShell } from './AccountScreenShell';
import { useAccountScreen } from './useAccountScreen';

function ForgotPasswordContent() {
  const screen = useAccountScreen();
  const { client, snapshot, labels, describeError, returnTarget } = screen;
  const words = labels.forgotPassword;
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const [sentTo, setSentTo] = useState<string | undefined>(undefined);
  const submission = useSubmission(describeError);
  const backToSignIn = (
    <AccountButton
      variant="link"
      label={words.backToSignIn}
      onPress={() => screen.navigate(screen.pathKeepingReturnTo('sign-in'))}
    />
  );

  if (sentTo !== undefined) {
    return (
      <>
        <AccountHeading>{words.confirmationTitle}</AccountHeading>
        <AccountNotice>{words.confirmation(sentTo)}</AccountNotice>
        <ResendControl
          labels={words.resend}
          onResend={async () => {
            await beginPasswordRecovery(client, { email: sentTo, ...returnTarget });
          }}
        />
        {backToSignIn}
      </>
    );
  }

  const submit = (): void => {
    const address = email.trim();
    const found = emailProblemOf(address);
    const message =
      found === 'empty' ? words.emailEmpty : found === 'shape' ? words.emailShape : undefined;
    setProblem(message);
    if (message !== undefined) return;
    void submission
      .run(async () => {
        await beginPasswordRecovery(client, { email: address, ...returnTarget });
      })
      .then((begun) => {
        if (begun) setSentTo(address);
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
        fieldErrors={problem === undefined ? [] : [problem]}
        failure={submission.failure}
      />
      <AccountField
        label={words.email}
        value={email}
        onChangeText={setEmail}
        error={problem}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        returnKeyType="go"
        onSubmitEditing={submit}
        editable={!submission.busy}
      />
      <AccountButton
        label={submission.busy ? words.submitting : words.submit}
        busy={submission.busy}
        onPress={submit}
      />
      {backToSignIn}
    </>
  );
}

/** The screen to ask for a mail that lets a person choose a new password; it says the same whether or not the address has an account. */
export function ForgotPasswordScreen() {
  return (
    <AccountScreenShell>
      <ForgotPasswordContent />
    </AccountScreenShell>
  );
}
