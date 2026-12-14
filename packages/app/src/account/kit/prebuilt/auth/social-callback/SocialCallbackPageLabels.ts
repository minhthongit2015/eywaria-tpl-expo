/** The words of the social sign-in callback page. */
export interface SocialCallbackPageLabels {
  /** The words of the main region's accessible name: a host translates them with the page. */
  readonly landmark: string;
  readonly title: string;
  /** While the host redeems the ticket the other account sent back. */
  readonly redeeming: string;
  /** The sign-in with the other account did not finish, whatever the reason. */
  readonly failed: string;
  readonly retry: string;
  readonly signInLink: string;
  /** The heading when the return is from linking a service to the signed-in account (`flow: "link"`). */
  readonly linkTitle: string;
  /** While the host redeems the ticket of a link. */
  readonly linkRedeeming: string;
  /** The link with the other service did not finish, whatever the reason. */
  readonly linkFailed: string;
  /** The way back after a failed link: the signed-in person goes to the profile, not to sign in. */
  readonly profileLink: string;
}
