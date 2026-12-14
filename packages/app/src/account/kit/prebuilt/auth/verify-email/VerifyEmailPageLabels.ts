import type { ConnectionLostLabels } from "../feedback/ConnectionLostLabels";
import type { ErrorSummaryLabels } from "../feedback/ErrorSummaryLabels";
import type { ResendControlLabels } from "../confirmation/ResendControlLabels";

/** The words of the verify-email page. */
export interface VerifyEmailPageLabels extends Pick<
  ConnectionLostLabels,
  "connectionLost"
> {
  /** The words of the main region's accessible name: a host translates them with the page. */
  readonly landmark: string;
  /** The words of the errorSummary this page draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  /** The words of the resend this page draws: a host translates them with the page. */
  readonly resend: ResendControlLabels;
  readonly checkingTitle: string;
  /** Status line while the host checks the link. */
  readonly checking: string;
  readonly verifiedTitle: string;
  /** Verified, when the host does not know the address. */
  readonly verified: string;
  /** Verified, with the address as the host gave it. */
  readonly verifiedFor: (email: string) => string;
  /** Said under a verified address, in place of the sign-in link, when the host says sign-in is closed. */
  readonly signInClosed: string;
  readonly invalidTitle: string;
  /** What is true of the link. */
  readonly invalid: string;
  /** Next step when the page can ask for a new link. */
  readonly invalidCanResend: string;
  /** Next step when it cannot. */
  readonly invalidCannotResend: string;
  readonly unavailableTitle: string;
  /** The check could not be made now; the link is not spent, so it may still work. */
  readonly unavailable: string;
  /** The button that asks the host to check again. */
  readonly retry: string;
  readonly email: string;
  readonly submit: string;
  readonly submitting: string;
  readonly emailEmpty: string;
  readonly emailShape: string;
  /** Fallback when a failed request carries no sentence. */
  readonly failed: string;
  /** Heading of the confirmation that replaces the form. */
  readonly sentTitle: string;
  /** The confirmation. It never says whether the address is waiting. */
  readonly sent: (email: string) => string;
  /** Said before the sign-in link. */
  readonly signInPrompt: string;
  readonly signIn: string;
}
