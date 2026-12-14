import type { ConnectionLostLabels } from "../feedback/ConnectionLostLabels";
import type { ErrorSummaryLabels } from "../feedback/ErrorSummaryLabels";
import type { PasswordFieldLabels } from "../password/PasswordFieldLabels";
import type { PasswordHintLabels } from "../password/PasswordHintLabels";
import type { SocialButtonsLabels } from "../social/SocialButtonsLabels";
import type { ResendControlLabels } from "../confirmation/ResendControlLabels";

/** The words of the register page. */
export interface RegisterPageLabels extends ConnectionLostLabels {
  /** The words of the main region's accessible name: a host translates them with the page. */
  readonly landmark: string;
  /** The words of the errorSummary this page draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  /** The words of the passwordField this page draws: a host translates them with the page. */
  readonly passwordField: PasswordFieldLabels;
  /** The words of the passwordHint this page draws: a host translates them with the page. */
  readonly passwordHint: PasswordHintLabels;
  /** The words of the social this page draws: a host translates them with the page. */
  readonly social: SocialButtonsLabels;
  /** The words of the resend this page draws: a host translates them with the page. */
  readonly resend: ResendControlLabels;
  readonly title: string;
  readonly subtitle: string;
  /** Status line while the host still finds out whether registration is open. */
  readonly checking: string;
  readonly closedTitle: string;
  /** Heading when the check could not be made now. */
  readonly unavailableTitle: string;
  /** The check could not be made now: what is true and that the reader can try again. */
  readonly unavailable: string;
  /** The button that asks again. */
  readonly retry: string;
  /** Account creation is closed: what is true and what the reader can do. */
  readonly closed: string;
  readonly displayName: string;
  readonly email: string;
  readonly password: string;
  readonly submit: string;
  readonly submitting: string;
  readonly displayNameEmpty: string;
  readonly displayNameLong: (max: number) => string;
  readonly emailEmpty: string;
  readonly emailShape: string;
  readonly passwordEmpty: string;
  readonly passwordShort: (min: number) => string;
  readonly passwordLong: (max: number) => string;
  /** Fallback when a failed attempt carries no sentence. */
  readonly failed: string;
  /** Heading of the confirmation that replaces the form. */
  readonly sentTitle: string;
  /** The confirmation. The same for every address, apart from the address as typed. */
  readonly sent: (email: string) => string;
  /** Said before the sign-in link. */
  readonly signInPrompt: string;
  readonly signIn: string;
}
