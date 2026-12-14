import type { AccountMenuActionId } from './AccountMenuActionId';

/** One entry of the menu's list of actions. */
export interface AccountMenuAction {
  readonly id: AccountMenuActionId;
  readonly label: string;
  readonly disabled?: boolean;
  /** Set apart from the entries above it: the ones that end a session. */
  readonly separated?: boolean;
}
