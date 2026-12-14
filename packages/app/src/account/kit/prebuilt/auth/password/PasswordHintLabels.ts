/** The words of the live password length hint. */
export interface PasswordHintLabels {
  /** Name of the length meter, read with its value. */
  readonly meterLabel: string;
  /** Nothing typed yet. */
  readonly empty: string;
  /** Under the minimum: what is typed and how many more are needed. */
  readonly short: (count: number, needed: number) => string;
  /** Long enough. */
  readonly ok: (count: number) => string;
  /** Over the maximum. */
  readonly long: (max: number) => string;
  /** Said once when the length reaches the minimum. */
  readonly announceOk: string;
  /** Said once when the length falls back under the minimum. */
  readonly announceShort: string;
  /** Said once when the length passes the maximum. */
  readonly announceLong: string;
}
