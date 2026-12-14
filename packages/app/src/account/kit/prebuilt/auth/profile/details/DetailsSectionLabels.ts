import type { ErrorSummaryLabels } from "../../feedback/ErrorSummaryLabels";

/** The words of the profile page's Details section. */
export interface DetailsSectionLabels {
  /** The words of the errorSummary this part draws: a host translates them with the page. */
  readonly errorSummary: ErrorSummaryLabels;
  readonly detailsHeading: string;
  readonly displayName: string;
  readonly displayNameEmpty: string;
  readonly displayNameLong: (max: number) => string;
  readonly saveDetails: string;
  readonly savingDetails: string;
  /** Said in a polite live region once the name was saved. */
  readonly detailsSaved: string;
  /** Fallback when a failed save carries no sentence. */
  readonly detailsFailed: string;
}
