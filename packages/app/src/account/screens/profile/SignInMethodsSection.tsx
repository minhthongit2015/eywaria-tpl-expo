import type { LinkedIdentity } from '@eywaria/eywaria-client-core';
import { useState } from 'react';
import { View } from 'react-native';
import { useSubmission } from '../../hooks/useSubmission';
import type { ProfilePageLabels } from '../../kit/prebuilt/auth/profile/ProfilePageLabels';
import type { SocialProviderId } from '../../social/SocialProviderId';
import {
  AccountBody,
  AccountButton,
  AccountHeading,
  AccountNotice,
  ErrorSummary,
  PasswordField,
  SocialButtons,
} from '../../ui';
import { linkedDateOf } from './linkedDateOf';

export interface SignInMethodsSectionProps {
  readonly labels: ProfilePageLabels;
  readonly identities: readonly LinkedIdentity[];
  /** The services that can still be linked: offered by the server and not linked yet. Empty on a device. */
  readonly linkProviders: readonly SocialProviderId[];
  readonly onUnlink: (id: string) => Promise<void>;
  readonly onLink: (provider: SocialProviderId, currentPassword?: string) => Promise<void>;
  /** Whether a refused link is the server asking for the password again. */
  readonly isReauthenticationRequired: (error: unknown) => boolean;
  readonly describeError: (error: unknown) => string;
}

/** The services linked to the account: each can be unlinked after a confirmation, and more can be linked, with the password asked again when the server wants it. */
export function SignInMethodsSection(props: SignInMethodsSectionProps) {
  const {
    labels,
    identities,
    linkProviders,
    onUnlink,
    onLink,
    isReauthenticationRequired,
    describeError,
  } = props;
  const [confirming, setConfirming] = useState<string | undefined>(undefined);
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const [reauth, setReauth] = useState<SocialProviderId | undefined>(undefined);
  const [currentPassword, setCurrentPassword] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const [linkFailure, setLinkFailure] = useState<string | undefined>(undefined);
  const submission = useSubmission(describeError);

  const unlink = (identity: LinkedIdentity): void => {
    setNotice(undefined);
    void submission
      .run(() => onUnlink(identity.id))
      .then((done) => {
        setConfirming(undefined);
        if (done) setNotice(labels.unlinked(labels.providerName(identity.provider)));
      });
  };

  const linkWithPassword = (): void => {
    if (reauth === undefined) return;
    if (currentPassword.length === 0) {
      setProblem(labels.currentPasswordEmpty);
      return;
    }
    setProblem(undefined);
    void submission
      .run(() => onLink(reauth, currentPassword))
      .then((done) => {
        if (done) {
          setReauth(undefined);
          setCurrentPassword('');
        }
      });
  };

  return (
    <>
      <AccountHeading level="section">{labels.methodsHeading}</AccountHeading>
      <ErrorSummary
        labels={labels.errorSummary}
        fieldErrors={problem === undefined ? [] : [problem]}
        failure={submission.failure ?? linkFailure}
      />
      {notice === undefined ? null : <AccountNotice>{notice}</AccountNotice>}
      {identities.length === 0 ? (
        <AccountBody>{labels.noIdentities}</AccountBody>
      ) : (
        <View accessibilityLabel={labels.linkedAccounts} style={{ gap: 12 }}>
          {identities.map((identity) => {
            const provider = labels.providerName(identity.provider);
            const date = linkedDateOf(identity.linkedAt);
            return (
              <View key={identity.id} style={{ gap: 8 }}>
                <AccountBody tone="strong">{`${provider}, ${identity.subjectLabel}`}</AccountBody>
                {date === undefined ? null : <AccountBody>{labels.linkedOn(date)}</AccountBody>}
                {confirming === identity.id ? (
                  <>
                    <AccountNotice>{labels.unlinkConfirm(provider)}</AccountNotice>
                    <AccountButton
                      label={submission.busy ? labels.unlinking : labels.confirmUnlink}
                      busy={submission.busy}
                      onPress={() => unlink(identity)}
                    />
                    <AccountButton
                      variant="secondary"
                      label={labels.cancel}
                      disabled={submission.busy}
                      onPress={() => setConfirming(undefined)}
                    />
                  </>
                ) : (
                  <AccountButton
                    variant="secondary"
                    label={labels.unlink}
                    accessibilityLabel={labels.unlinkNamed(provider, identity.subjectLabel)}
                    disabled={submission.busy}
                    onPress={() => {
                      setNotice(undefined);
                      submission.clearFailure();
                      setConfirming(identity.id);
                    }}
                  />
                )}
              </View>
            );
          })}
        </View>
      )}
      {reauth === undefined ? (
        <SocialButtons
          providers={linkProviders}
          intent="link"
          labels={{ ...labels.social, groupLabel: labels.linkGroup }}
          disabled={submission.busy}
          onChoose={(provider) => {
            setLinkFailure(undefined);
            return onLink(provider).catch((error: unknown) => {
              if (isReauthenticationRequired(error)) {
                setReauth(provider);
                return;
              }
              throw error;
            });
          }}
          onError={(error) => setLinkFailure(describeError(error))}
        />
      ) : (
        <>
          <AccountNotice>{labels.reauthExplanation(labels.providerName(reauth))}</AccountNotice>
          <PasswordField
            label={labels.currentPassword}
            toggleLabels={labels.passwordField}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            error={problem}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={linkWithPassword}
            editable={!submission.busy}
          />
          <AccountButton
            label={submission.busy ? labels.reauthSubmitting : labels.reauthSubmit}
            busy={submission.busy}
            onPress={linkWithPassword}
          />
          <AccountButton
            variant="secondary"
            label={labels.cancel}
            disabled={submission.busy}
            onPress={() => {
              setReauth(undefined);
              setCurrentPassword('');
              setProblem(undefined);
            }}
          />
        </>
      )}
    </>
  );
}
