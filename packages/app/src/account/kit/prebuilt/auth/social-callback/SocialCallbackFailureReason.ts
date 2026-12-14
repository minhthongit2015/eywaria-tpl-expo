/** Why a return from an outside provider carried `#error=<reason>` instead of a ticket. */
export type SocialCallbackFailureReason =
  | "denied"
  | "failed"
  | "not-registered"
  | "registration-disabled"
  | "email-not-verified"
  | "email-in-use"
  | "account-unavailable"
  | "already-linked";
