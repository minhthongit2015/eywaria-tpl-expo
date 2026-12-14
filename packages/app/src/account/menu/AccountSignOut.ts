import type { AccountMenuAttempt } from './AccountMenuAttempt';

export interface AccountSignOut {
  /** Which sign-out is running, if one is. */
  readonly busy: AccountMenuAttempt | undefined;
  /** The sentence for the last failure, until the next try or until it is dismissed. */
  readonly failure: string | undefined;
  readonly run: (attempt: AccountMenuAttempt) => Promise<void>;
  /** Runs again the sign-out that failed: an account the first try did end is not asked again. */
  readonly retry: () => void;
  readonly dismiss: () => void;
}
