import type { ConnectionLostLabels } from "../feedback/ConnectionLostLabels";
import type { ErrorSummaryLabels } from "../feedback/ErrorSummaryLabels";
import type { PasswordFieldLabels } from "../password/PasswordFieldLabels";
import type { PasswordHintLabels } from "../password/PasswordHintLabels";

/** The words of the reset-password page. */
export interface ResetPasswordPageLabels extends ConnectionLostLabels {
  /** The words of the main region's accessible name: a host translates them with the page. */
  readonly landmark: string;
  /** The words of the errorSummary this page draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  /** The words of the passwordField this page draws: a host translates them with the page. */
  readonly passwordField: PasswordFieldLabels;
  /** The words of the passwordHint this page draws: a host translates them with the page. */
  readonly passwordHint: PasswordHintLabels;
  /** Heading while the link is being checked. */
  readonly checkingTitle: string;
  readonly checking: string;
  readonly title: string;
  /** Whose password it is, with the address exactly as given. */
  readonly forAccount: (maskedEmail: string) => string;
  /** Said when no address was given. */
  readonly forYourAccount: string;
  readonly newPassword: string;
  readonly submit: string;
  readonly submitting: string;
  readonly passwordEmpty: string;
  readonly passwordShort: (minLength: number) => string;
  readonly passwordLong: (maxLength: number) => string;
  /** Fallback when a failed reset carries no sentence. */
  readonly failed: string;
  readonly changedTitle: string;
  /** Says the password changed, and does not say the reader is signed in. */
  readonly changed: string;
  readonly signIn: string;
  readonly invalidTitle: string;
  readonly invalid: string;
  readonly getNewLink: string;
  readonly unavailableTitle: string;
  /** The check could not be made now; the link is not spent, so it may still work. */
  readonly unavailable: string;
  /** The button that asks the host to check again. */
  readonly retry: string;
}
