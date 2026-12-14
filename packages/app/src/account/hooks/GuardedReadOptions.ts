export interface GuardedReadOptions<Value, Failed extends string> {
  /** False while what the read needs is not known yet (the link that opened the screen is told asynchronously). */
  readonly ready: boolean;
  /** The read; `undefined` when there is nothing to ask (no token in the link), which is `missing`. */
  readonly read: (() => Promise<Value>) | undefined;
  /** The phase when there is nothing to ask. */
  readonly missing: Failed;
  /** The phase a failed read is: the server could not be reached, or it refused. */
  readonly onFailure: (error: unknown) => Failed;
}
