/** What the server of one account slot does with the calls session resumption makes, scriptable and recorded. */
export interface FakeShellServer {
  readonly exchange: jest.Mock;
  readonly revoke: jest.Mock;
  readonly issue: jest.Mock;
  /** The `client.deviceId` of the sign-in that opened the slot's session. */
  sessionDevice: string | undefined;
  /** The redemptions of a ticket, as the sign-in's `continue` received them. */
  readonly redeemed: Record<string, unknown>[];
  /** Who the resumed session belongs to. */
  resumesAs: string;
  /** Who a password sign-in opens a session for. */
  signsInAs: string;
  /** Every `client.deviceId` a sign-in began with here, in order (`undefined` for one that named none). */
  readonly signInDevices: (string | undefined)[];
  /**
   * As the server does: a session is issued a credential only for the device its sign-in named, so one that named none is refused
   * like one that named another. Off by default.
   */
  enforcesSessionDevice: boolean;
}
