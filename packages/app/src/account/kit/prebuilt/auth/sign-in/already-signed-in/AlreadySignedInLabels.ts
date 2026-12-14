/** The words of the sign-in page for someone who is already signed in. */
export interface AlreadySignedInLabels {
  /** Heading of the page in this state. */
  readonly title: string;
  /** Says who is signed in, given the name or address the host passed. */
  readonly as: (who: string) => string;
  /** Says it when the host named no one: nothing is asked of the person. */
  readonly anonymous: string;
  /** Under the status, beside the way to another account: the current account is kept. Given the name the host passed. */
  readonly stays: (who: string) => string;
  /** The same line when the host named no one. */
  readonly staysAnonymous: string;
  /** Goes on to where the person was headed, as the account that is signed in. */
  readonly continueAs: (who: string) => string;
  /** The same button when the host named no one. */
  readonly continue: string;
  /** Moves to another account, which asks for its own sign-in; the current one is kept. */
  readonly addAccount: string;
  /** Status while the host moves on by itself. */
  readonly continuing: string;
  /** The same status when the host names where it is going. */
  readonly continuingTo: (destination: string) => string;
}
