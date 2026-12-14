/**
 * The fragment of the link that opened an account screen, where the server puts a mailed token and a provider's
 * ticket (a fragment is never sent to a server or kept in its logs, a query is).
 */
export interface LinkFragment {
  /** False until the app has said whether it was opened by a link: a screen that reads the token waits for it. */
  readonly resolved: boolean;
  /** The fragment, `#` included; empty when there is none. */
  readonly fragment: string;
}
