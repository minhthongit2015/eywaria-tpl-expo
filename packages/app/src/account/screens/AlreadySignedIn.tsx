import { View } from 'react-native';
import type { AlreadySignedInLabels } from '../kit/prebuilt/auth/sign-in/already-signed-in/AlreadySignedInLabels';
import { AccountBody, AccountButton, AccountHeading } from '../ui';

export interface AlreadySignedInProps {
  readonly labels: AlreadySignedInLabels;
  /** Who the app is acting as; absent when the account has no name to show. */
  readonly who: string | undefined;
  readonly onContinue: () => void;
  readonly onAddAnother: () => void;
}

/** What the sign-in screen says to a person who opens it while an account is already signed in: nothing to do, or continue, or sign in as someone else. */
export function AlreadySignedIn({ labels, who, onContinue, onAddAnother }: AlreadySignedInProps) {
  return (
    <View style={{ gap: 16 }}>
      <AccountHeading>{labels.title}</AccountHeading>
      <AccountBody>{who === undefined ? labels.anonymous : labels.as(who)}</AccountBody>
      <AccountBody>{who === undefined ? labels.staysAnonymous : labels.stays(who)}</AccountBody>
      <AccountButton
        label={who === undefined ? labels.continue : labels.continueAs(who)}
        onPress={onContinue}
      />
      <AccountButton variant="secondary" label={labels.addAccount} onPress={onAddAnother} />
    </View>
  );
}
