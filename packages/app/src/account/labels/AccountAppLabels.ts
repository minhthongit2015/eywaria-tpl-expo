/** The words only the native binding says: the mount's wait and the header entry. */
export interface AccountAppLabels {
  /** Shown while the first session check of a required-session app is pending. */
  readonly checking: string;
  /** Shown when the server cannot be reached and the app needs a session. */
  readonly unreachable: string;
  /** Shown on an account screen when the accounts of the device could not be opened. */
  readonly unavailable: string;
  readonly retry: string;
  /** The header button of a person with no account. */
  readonly signIn: string;
  /** The accessible name of the group of account actions of a screen. */
  readonly accountRegion: string;
}
