import type { AccountMenuAction } from './AccountMenuAction';
import type { AccountMenuIdentity } from './AccountMenuIdentity';

/** What the menu shows, decided apart from how it is drawn. */
export interface AccountMenuModel {
  /** Who the app is acting as: the account's name, or that nobody is signed in. */
  readonly subjectLabel: string;
  /** The trigger's accessible name. */
  readonly triggerLabel: string;
  /** Above the accounts: "Signed in as", or "Accounts" when the active one has no session. */
  readonly heading: string;
  readonly identities: readonly AccountMenuIdentity[];
  readonly actions: readonly AccountMenuAction[];
}
