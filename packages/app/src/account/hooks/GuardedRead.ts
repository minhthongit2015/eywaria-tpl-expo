/** What a guarded read has found: still asking, the value, or one of the host's failure phases. */
export interface GuardedRead<Value, Failed extends string> {
  readonly phase: 'checking' | 'ready' | Failed;
  readonly value: Value | undefined;
  /** Asks again. A screen offers it only in the phase that says the server could not be reached. */
  readonly retry: () => void;
}
