import {
  getRegistrationAvailability,
  readTokenFromLocationFragment,
  resendVerification,
} from '@eywaria/eywaria-client-core';
import { useEffect, useState } from 'react';
import { useLinkVerification } from '../hooks/useLinkVerification';
import { useSubmission } from '../hooks/useSubmission';
import { useLinkFragment } from '../link/useLinkFragment';
import { emailProblemOf } from '../kit/prebuilt/auth/validation/emailProblemOf';
import {
  AccountBody,
  AccountButton,
  AccountField,
  AccountHeading,
  AccountNotice,
  AccountProgress,
  ErrorSummary,
  ResendControl,
} from '../ui';
import { AccountScreenShell } from './AccountScreenShell';
import { useAccountScreen } from './useAccountScreen';

function VerifyEmailContent() {
  const screen = useAccountScreen();
  const { client, snapshot, labels, config, describeError, returnTarget } = screen;
  const words = labels.verifyEmail;
  const link = useLinkFragment();
  const verification = useLinkVerification(
    client,
    readTokenFromLocationFragment(link.fragment),
    link.resolved,
  );
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const [sentTo, setSentTo] = useState<string | undefined>(undefined);
  // Whether this app still takes new people: when it does not, a verified person is told sign-in is closed.
  const [signInClosed, setSignInClosed] = useState(false);
  const submission = useSubmission(describeError);

  useEffect(() => {
    let alive = true;
    getRegistrationAvailability(client, { clientId: config.clientId }).then(
      ({ enabled }) => {
        if (alive) setSignInClosed(!enabled);
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [client, config.clientId]);

  const signInLine = (
    <AccountButton
      variant="link"
      label={words.signIn}
      onPress={() => screen.navigate(screen.pathKeepingReturnTo('sign-in'))}
    />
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
        <AccountBody>{words.signInPrompt}</AccountBody>
        {signInLine}
      </>
    );
  }

  if (verification.phase === 'checking') {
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
  if (verification.phase === 'unavailable') {
    return (
      <>
        <AccountHeading>{words.unavailableTitle}</AccountHeading>
        <AccountBody>{words.unavailable}</AccountBody>
        <AccountButton label={words.retry} onPress={verification.retry} />
      </>
    );
  }
  if (verification.phase === 'verified') {
    return (
      <>
        <AccountHeading>{words.verifiedTitle}</AccountHeading>
        <AccountBody tone="strong">
          {verification.email === undefined
            ? words.verified
            : words.verifiedFor(verification.email)}
        </AccountBody>
        {signInClosed ? <AccountBody>{words.signInClosed}</AccountBody> : signInLine}
      </>
    );
  }

  const resend = (): void => {
    const address = email.trim();
    const found = emailProblemOf(address);
    const message =
      found === 'empty' ? words.emailEmpty : found === 'shape' ? words.emailShape : undefined;
    setProblem(message);
    if (message !== undefined) return;
    void submission
      .run(async () => {
        await resendVerification(client, { email: address, ...returnTarget });
      })
      .then((sent) => {
        if (sent) setSentTo(address);
      });
  };

  return (
    <>
      <AccountHeading>{words.invalidTitle}</AccountHeading>
      <AccountBody>{`${words.invalid} ${words.invalidCanResend}`}</AccountBody>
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
        onSubmitEditing={resend}
        editable={!submission.busy}
      />
      <AccountButton
        label={submission.busy ? words.submitting : words.submit}
        busy={submission.busy}
        onPress={resend}
      />
      {signInLine}
    </>
  );
}

/** The screen a verification link opens: it spends the link, and for one that does not work offers a new mail. */
export function VerifyEmailScreen() {
  return (
    <AccountScreenShell>
      <VerifyEmailContent />
    </AccountScreenShell>
  );
}
