import type { IdentityRowLabels } from "./IdentityRowLabels";
import type { ReauthenticationFormLabels } from "./ReauthenticationFormLabels";
import type { ErrorSummaryLabels } from "../../feedback/ErrorSummaryLabels";
import type { SocialButtonsLabels } from "../../social/SocialButtonsLabels";

/** The words of the profile page's sign-in methods. */
export interface SignInMethodsSectionLabels
  extends IdentityRowLabels, ReauthenticationFormLabels {
  /** The words of the errorSummary this part draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  /** The words of the social this part draws: a host translates them with the page. */
  readonly social: SocialButtonsLabels;
  readonly methodsHeading: string;
  /** Names the list of linked accounts. */
  readonly linkedAccounts: string;
  /** The empty list. */
  readonly noIdentities: string;
  /** Names the group of buttons that link another account. */
  readonly linkGroup: string;
  /** Said once an account was unlinked, in a status that takes focus where the row was. */
  readonly unlinked: (provider: string) => string;
  /** Fallback when a failed unlink carries no sentence. */
  readonly unlinkFailed: string;
  /** Fallback when a failed link carries no sentence. */
  readonly linkFailed: string;
}
