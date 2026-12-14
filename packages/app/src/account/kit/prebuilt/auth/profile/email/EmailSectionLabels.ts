import type { ErrorSummaryLabels } from "../../feedback/ErrorSummaryLabels";
import type { PasswordFieldLabels } from "../../password/PasswordFieldLabels";

/** The words of the profile page's Email section. */
export interface EmailSectionLabels {
  /** The words of the errorSummary this part draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  /** The words of the passwordField this part draws: a host translates them with the page. */
  readonly passwordField: PasswordFieldLabels;
  readonly emailHeading: string;
  /** Names the address in use, above the address. */
  readonly currentEmail: string;
  readonly noEmail: string;
  readonly emailVerified: string;
  readonly emailNotVerified: string;
  /** A change was asked for and its link has not been opened: names the address the link went to. */
  readonly emailPending: (pending: string) => string;
  readonly newEmail: string;
  readonly emailEmpty: string;
  readonly emailShape: string;
  readonly currentPassword: string;
  readonly currentPasswordEmpty: string;
  readonly changeEmail: string;
  readonly changingEmail: string;
  /** Replaces the form once the request went out. Identical for every address. */
  readonly emailChangeSent: string;
  /** Brings the form back after the confirmation, for a typo in the new address. */
  readonly changeEmailAgain: string;
  /** Fallback when a failed request carries no sentence. */
  readonly emailChangeFailed: string;
  /** Replaces the form for an account that has no password. */
  readonly passwordNotSet: string;
}
