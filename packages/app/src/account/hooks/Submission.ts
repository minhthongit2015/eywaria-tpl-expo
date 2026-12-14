/** One form's submit: whether it is working, why the last try failed, and the call that runs it. */
export interface Submission {
  readonly busy: boolean;
  /** The sentence for the last failure, until the next try. */
  readonly failure: string | undefined;
  /** Runs `work` unless one is already running; resolves whether it succeeded. A failure is kept as `failure`, never thrown. */
  readonly run: (work: () => Promise<void>) => Promise<boolean>;
  /** Forgets the last failure (a form being edited again). */
  readonly clearFailure: () => void;
}
