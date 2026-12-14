import type { ErrorSummaryLabels } from "../feedback/ErrorSummaryLabels";
import type { PasswordFieldLabels } from "../password/PasswordFieldLabels";
import type { PasswordHintLabels } from "../password/PasswordHintLabels";

/** The words of the change-password panel. */
export interface ChangePasswordPanelLabels {
  /** The words of the errorSummary this part draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  /** The words of the passwordField this part draws: a host translates them with the page. */
  readonly passwordField: PasswordFieldLabels;
  /** The words of the passwordHint this part draws: a host translates them with the page. */
  readonly passwordHint: PasswordHintLabels;
  readonly passwordHeading: string;
  readonly currentPassword: string;
  readonly currentPasswordEmpty: string;
  readonly newPassword: string;
  readonly newPasswordEmpty: string;
  readonly newPasswordShort: (min: number) => string;
  readonly newPasswordLong: (max: number) => string;
  readonly changePassword: string;
  readonly changingPassword: string;
  /** Said in a polite live region once the password changed. */
  readonly passwordChanged: string;
  /** Fallback when a failed change carries no sentence. */
  readonly passwordChangeFailed: string;
  /** Replaces the form for an account that has no password. */
  readonly passwordNotSet: string;
}
