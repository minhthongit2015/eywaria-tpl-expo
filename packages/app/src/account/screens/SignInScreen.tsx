import { signInWithPassword } from '@eywaria/eywaria-client-core';
import { useEffect, useRef, useState } from 'react';
import { useRegistrationAvailability } from '../hooks/useRegistrationAvailability';
import { useSubmission } from '../hooks/useSubmission';
import { ACCOUNT_CLIENT_KIND } from '../ACCOUNT_CLIENT_KIND';
import {
  AccountBody,
  AccountButton,
  AccountField,
  AccountHeading,
  AccountNotice,
  ErrorSummary,
  PasswordField,
  SocialButtons,
} from '../ui';
import { AccountScreenShell } from './AccountScreenShell';
import { AlreadySignedIn } from './AlreadySignedIn';
import type { AccountScreen } from './AccountScreen';
import { useAccountScreen } from './useAccountScreen';
import { useSocialProviders } from './useSocialProviders';

function SignInContent() {
  const screen: AccountScreen = useAccountScreen();
  const { client, controller, snapshot, labels, config, describeError } = screen;
  const words = labels.signIn;
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [problems, setProblems] = useState<readonly string[]>([]);
  const submission = useSubmission(describeError);
  const availability = useRegistrationAvailability(client, config.clientId);
  const providers = useSocialProviders(screen);
  const [socialFailure, setSocialFailure] = useState<string | undefined>(undefined);

  // A session that was there when the screen opened (the account's, once its client has said): not the one the
  // form is about to create, so a person who just signed in here is moved on and never sees this state.
  const [openedSignedIn, setOpenedSignedIn] = useState<boolean | undefined>(undefined);
  const { sessionKnown, session } = snapshot.active;
  useEffect(() => {
    if (openedSignedIn === undefined && sessionKnown) setOpenedSignedIn(session !== null);
  }, [openedSignedIn, sessionKnown, session]);
  const alreadySignedIn = openedSignedIn === true && session !== null;

  // A sign-in that happens while the screen is open (this form, or a saved sign-in restored) leaves it once.
  const left = useRef(false);
  const leave = (destination: string | undefined): void => {
    if (left.current) return;
    left.current = true;
    screen.leaveTo(destination);
  };
  useEffect(() => {
    if (openedSignedIn === false && session !== null) leave(screen.returnTo);
    // `leave` and `screen` change on every draw; what decides is the session appearing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openedSignedIn, session]);

  const submit = (): void => {
    const name = identifier.trim();
    const found = [
      name.length === 0 ? words.identifierEmpty : undefined,
      password.length === 0 ? words.passwordEmpty : undefined,
    ].filter((message): message is string => message !== undefined);
    setProblems(found);
    if (found.length > 0) return;
    // Read before the sign-in: the moment a session exists the screen moves on, and the place to come back to
    // must not depend on a route that is already gone.
    const destination = screen.returnTo;
    void submission
      .run(async () => {
        // A device that keeps saved sign-ins names its install here, or the server will not issue one for this session.
        const deviceId = await controller.deviceIdOf();
        await signInWithPassword(client, {
          subjectId: name,
          password,
          clientId: config.clientId,
          clientKind: ACCOUNT_CLIENT_KIND,
          tenant: config.tenant,
          ...(deviceId === undefined ? {} : { deviceId }),
        });
      })
      .then((signedIn) => {
        if (signedIn) leave(destination);
      });
  };

  if (alreadySignedIn) {
    const active = snapshot.accounts.find((account) => account.slot === snapshot.activeSlot);
    const who = active?.label ?? active?.subjectId ?? session?.subject.id;
    return (
      <AlreadySignedIn
        labels={words.alreadySignedIn}
        who={who}
        onContinue={() => leave(screen.returnTo)}
        onAddAnother={() => {
          // A fresh account has no session: the screen is drawn afresh for it, with the form.
          controller.addAccount();
        }}
      />
    );
  }

  return (
    <>
      <AccountHeading>{words.title}</AccountHeading>
      <AccountBody>{words.subtitle}</AccountBody>
      {snapshot.active.connectionLost ? (
        <AccountNotice>{words.connectionLost}</AccountNotice>
      ) : null}
      <ErrorSummary
        labels={words.errorSummary}
        fieldErrors={problems}
        failure={submission.failure ?? socialFailure}
      />
      <AccountField
        label={words.identifier}
        value={identifier}
        onChangeText={(value) => {
          setIdentifier(value);
          submission.clearFailure();
        }}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
        keyboardType="email-address"
        returnKeyType="next"
        editable={!submission.busy}
      />
      <PasswordField
        label={words.password}
        toggleLabels={words.passwordField}
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          submission.clearFailure();
        }}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        editable={!submission.busy}
      />
      <AccountButton
        label={submission.busy ? words.submitting : words.submit}
        busy={submission.busy}
        onPress={submit}
      />
      <AccountButton
        variant="link"
        label={words.forgotPassword}
        onPress={() => screen.navigate(screen.pathKeepingReturnTo('forgot-password'))}
      />
      {availability.phase === 'open' ? (
        <>
          <AccountBody>{words.noAccount}</AccountBody>
          <AccountButton
            variant="link"
            label={words.register}
            onPress={() => screen.navigate(screen.pathKeepingReturnTo('register'))}
          />
        </>
      ) : null}
      <SocialButtons
        providers={providers}
        intent="sign-in"
        labels={words.social}
        disabled={submission.busy}
        onChoose={(provider) => {
          setSocialFailure(undefined);
          return screen.startSocial('sign-in', provider);
        }}
        onError={(error) => setSocialFailure(describeError(error))}
      />
    </>
  );
}

/**
 * The sign-in screen: an email address or account name and a password, the ways to a new account or a new
 * password, the provider buttons the server offers (on the web target), and a way on for a person who is already
 * signed in. Signing in comes back to where the person was headed, or to the start.
 */
export function SignInScreen() {
  return (
    <AccountScreenShell>
      <SignInContent />
    </AccountScreenShell>
  );
}
