/**
 * Every word the account menu says. A label that names an account takes it as a function, so a language that
 * puts the name elsewhere in the sentence is not forced to follow English.
 *
 * Mirrors the web kit's `AccountMenuLabels` (`@eywaria-libs/ui-integrations/account-menu`): the same parts in
 * the same words, so a person who uses the web app and this one is told the same things.
 */
export interface AccountMenuLabels {
  /** The trigger's accessible name while an account is signed in. */
  readonly open: (account: string) => string;
  /** The trigger's accessible name while the app has no signed-in account (adding one, or one that ended). */
  readonly choose: string;
  /** The name of the account list when no account is signed in. */
  readonly accounts: string;
  /** Above the account the app is acting as. */
  readonly signedInAs: string;
  /** The trigger's label and the menu's name for the active account when it has no session. */
  readonly notSignedIn: string;
  readonly defaultAccount: string;
  /** Under a remembered account whose session ended: what it is and what to do. */
  readonly signedOutAccount: string;
  readonly addAccount: string;
  readonly setDefault: string;
  readonly profile: string;
  readonly signOut: string;
  readonly signingOut: string;
  readonly signOutAll: string;
  /** Said when signing out of one account could not reach the server. */
  readonly signOutFailed: string;
  /** Said when some accounts of a sign-out of all could not be ended; the count is of those left. */
  readonly signOutAllFailed: (remaining: number) => string;
  readonly retry: string;
  /** The accessible name of the button that closes the menu. */
  readonly close: string;
}
