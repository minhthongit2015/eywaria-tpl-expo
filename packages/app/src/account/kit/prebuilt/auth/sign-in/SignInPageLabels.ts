import type { AlreadySignedInLabels } from "./already-signed-in/AlreadySignedInLabels";
import type { ConnectionLostLabels } from "../feedback/ConnectionLostLabels";
import type { ErrorSummaryLabels } from "../feedback/ErrorSummaryLabels";
import type { PasswordFieldLabels } from "../password/PasswordFieldLabels";
import type { SocialButtonsLabels } from "../social/SocialButtonsLabels";

/** The words of the sign-in page. */
export interface SignInPageLabels extends ConnectionLostLabels {
  /** The words of the page for someone who is already signed in. */
  readonly alreadySignedIn: AlreadySignedInLabels;
  /** The words of the main region's accessible name: a host translates them with the page. */
  readonly landmark: string;
  /** The words of the errorSummary this page draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  /** The words of the passwordField this page draws: a host translates them with the page. */
  readonly passwordField: PasswordFieldLabels;
  /** The words of the social this page draws: a host translates them with the page. */
  readonly social: SocialButtonsLabels;
  readonly title: string;
  readonly subtitle: string;
  readonly identifier: string;
  readonly password: string;
  readonly submit: string;
  readonly submitting: string;
  readonly forgotPassword: string;
  /** Said before the register link. */
  readonly noAccount: string;
  readonly register: string;
  readonly identifierEmpty: string;
  readonly passwordEmpty: string;
  /** Fallback when a failed sign-in carries no sentence. */
  readonly failed: string;
}
