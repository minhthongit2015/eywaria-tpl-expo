import type { PasswordFieldLabels } from "../../password/PasswordFieldLabels";

/** The words of the password step that linking an account asks for when the sign-in is not recent. */
export interface ReauthenticationFormLabels {
  /** The words of the passwordField this part draws: a host translates them with the page. */
  readonly passwordField: PasswordFieldLabels;
  /** Says why a password is asked for, given the provider's name. */
  readonly reauthExplanation: (provider: string) => string;
  readonly currentPassword: string;
  readonly currentPasswordEmpty: string;
  readonly reauthSubmit: string;
  readonly reauthSubmitting: string;
  readonly cancel: string;
  readonly providerName: (provider: string) => string;
}
