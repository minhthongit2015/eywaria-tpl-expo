import type { ConnectionLostLabels } from "../feedback/ConnectionLostLabels";
import type { ErrorSummaryLabels } from "../feedback/ErrorSummaryLabels";
import type { ResendControlLabels } from "../confirmation/ResendControlLabels";

/** The words of the forgot-password page. */
export interface ForgotPasswordPageLabels extends ConnectionLostLabels {
  /** The words of the main region's accessible name: a host translates them with the page. */
  readonly landmark: string;
  /** The words of the errorSummary this page draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  /** The words of the resend this page draws: a host translates them with the page. */
  readonly resend: ResendControlLabels;
  readonly title: string;
  readonly subtitle: string;
  readonly email: string;
  readonly submit: string;
  readonly submitting: string;
  readonly backToSignIn: string;
  readonly emailEmpty: string;
  readonly emailShape: string;
  /** Heading once the form was sent. */
  readonly confirmationTitle: string;
  /**
   * What happens next, as typed. The same sentence for every address: it never
   * says whether an account exists.
   */
  readonly confirmation: (email: string) => string;
  /** Fallback when a failed send carries no sentence. */
  readonly failed: string;
}
