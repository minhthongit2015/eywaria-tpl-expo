/** The words of one linked account in the profile page's sign-in methods. */
export interface IdentityRowLabels {
  /** A provider's name in words, from the id the server uses. */
  readonly providerName: (provider: string) => string;
  /** Given the date already formatted for the reader's locale. */
  readonly linkedOn: (date: string) => string;
  readonly unlink: string;
  /** The Unlink button's accessible name: which account it unlinks. */
  readonly unlinkNamed: (provider: string, subject: string) => string;
  /** The question that replaces the row while an unlink waits for its confirmation. */
  readonly unlinkConfirm: (provider: string) => string;
  readonly confirmUnlink: string;
  readonly unlinking: string;
  readonly cancel: string;
}
