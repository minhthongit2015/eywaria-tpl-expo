export interface PendingWrite {
  readonly key: string;
  readonly value: string;
  /** Lets this one write settle. */
  release(): void;
}
