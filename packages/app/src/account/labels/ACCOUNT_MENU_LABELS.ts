import type { AccountMenuLabels } from './AccountMenuLabels';

/**
 * The English words of the account menu: the web menu's, with its copy sheet in ui-integrations
 * (`technical-docs/copy/account-menu-copy.md`), and `close`, which only the native sheet of this template has
 * (`technical-docs/copy/account-native-copy.md`).
 */
export const ACCOUNT_MENU_LABELS: AccountMenuLabels = Object.freeze<AccountMenuLabels>({
  open: (account) => `Open account menu for ${account}`,
  choose: 'Choose an account',
  accounts: 'Accounts',
  signedInAs: 'Signed in as',
  notSignedIn: 'Not signed in',
  defaultAccount: 'Default account',
  signedOutAccount: 'Signed out. Sign in again.',
  addAccount: 'Add account',
  setDefault: 'Set as default account',
  profile: 'Profile',
  signOut: 'Sign out',
  signingOut: 'Signing out…',
  signOutAll: 'Sign out of all accounts',
  signOutFailed: "Couldn't sign out. Check your connection and try again.",
  signOutAllFailed: (remaining) =>
    remaining === 1
      ? "Couldn't sign out of 1 account. Check your connection and try again."
      : `Couldn't sign out of ${remaining} accounts. Check your connection and try again.`,
  retry: 'Retry',
  close: 'Close',
});
