/** The words of the "send it again" control. */
export interface ResendControlLabels {
  readonly action: string;
  readonly sending: string;
  /** Said after a send, and why the button is off for a while. */
  readonly sent: string;
  /** Fallback when a failed send carries no sentence. */
  readonly failed: string;
}
