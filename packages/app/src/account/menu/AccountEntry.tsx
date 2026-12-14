import { usePathname, useRouter, type Href } from 'expo-router';
import { accountPageOf } from '../kit/account/paths/accountPageOf';
import { signInHrefFrom } from '../paths/signInHrefFrom';
import { useNativeAccountsState } from '../state/useNativeAccountsState';
import { AccountButton } from '../ui';
import { AccountMenu } from './AccountMenu';

/**
 * The account entry of a screen's header: a person with a remembered account gets the account menu; a person with
 * none gets a Sign in button that comes back to the screen they were on. Nothing is drawn while the accounts open
 * or when they could not be opened, and the button is not drawn on an account screen, where the form is already in
 * front of the person. Never a gate: the app is the same with or without an account.
 */
export function AccountEntry() {
  const state = useNativeAccountsState();
  const pathname = usePathname();
  const router = useRouter();
  if (state.status !== 'ready') return null;
  const hasAccount = state.snapshot.accounts.length > 0 || state.snapshot.active.session !== null;
  if (hasAccount) return <AccountMenu />;
  if (accountPageOf(pathname) !== undefined) return null;
  return (
    <AccountButton
      variant="link"
      label={state.config.labels.app.signIn}
      onPress={() => router.push(signInHrefFrom(pathname) as Href)}
    />
  );
}
