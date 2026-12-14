/** The words a form page uses while the host's connection to the server is lost. */
export interface ConnectionLostLabels {
  /** Said above the form for as long as the connection is lost, whether or not a submit is pending. */
  readonly connectionLost: string;
  /** The submit button's label while a submit is pending and the connection is lost (a participle, like `submitting`). */
  readonly waiting: string;
}
