import type { ConnectionLostLabels } from "../feedback/ConnectionLostLabels";

/** The words of the confirm-email-change page. */
export interface ConfirmEmailChangePageLabels extends Pick<
  ConnectionLostLabels,
  "connectionLost"
> {
  /** The words of the main region's accessible name: a host translates them with the page. */
  readonly landmark: string;
  readonly title: string;
  /** While the link from the email is being checked. */
  readonly checking: string;
  /** The address is shown as it was stored. */
  readonly confirmed: (email: string) => string;
  /** Said when the host does not pass the new address. */
  readonly confirmedWithoutEmail: string;
  /** Not valid, already used, replaced by a newer one, or expired: one sentence for all of them. */
  readonly invalid: string;
  /** The check could not be made now; the link is not spent, so it may still work. */
  readonly unavailable: string;
  /** The button that asks the host to check again. */
  readonly retry: string;
  readonly profileLink: string;
  readonly signInLink: string;
}
