import type { AccountErrorCode } from './AccountErrorCode';

/**
 * The sentence for every failure an account page can show.
 *
 * Every sentence is enumeration-neutral: none says whether an address has an account, and the one for a
 * call made too often does not say which limit it hit. `byCode` is a total record, so a code added to
 * the server's sets does not compile until it has a sentence.
 */
export interface AccountErrorLabels {
  readonly byCode: Readonly<Record<AccountErrorCode, string>>;
  /** The server could not be reached, or did not answer in time. */
  readonly connection: string;
  /**
   * Said for a refused current password on the profile (a change of password or address, a link that asks for
   * it). The server answers a wrong password and an account that has no password alike (`AUTHENTICATION_FAILED`),
   * so the one sentence also tells a person who signed up with another account where to set one.
   */
  readonly currentPasswordRefused: string;
  /** A failure with no code the page knows. */
  readonly fallback: string;
}
