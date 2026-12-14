import type { SocialCallbackFailureReason } from "./SocialCallbackFailureReason";

/**
 * Why a return from an outside provider carried `#error=<reason>` and not a ticket, one sentence each for
 * {@link SocialCallbackPage}'s `failure`: what happened and the next step, in the kit's one voice (the copy sheet,
 * "Social callback reasons", holds the same eight with their voice check). Each is written for the person who
 * signed in with the provider, so it may say what the reason means for that person (no account is linked to their
 * sign-in; an account already uses the address the provider proved) and never says anything about an address a
 * person typed.
 */
export const SOCIAL_CALLBACK_FAILURES: Readonly<
  Record<SocialCallbackFailureReason, string>
> = Object.freeze({
  denied:
    "We could not sign you in because access was not allowed. Try again and allow access when asked.",
  failed: "We could not finish signing you in. Try again in a moment.",
  "not-registered":
    "No account is linked to the service you signed in with. Create one with it, or sign in and link it from your profile.",
  "registration-disabled":
    "We are not creating new accounts for this app. If you already have one, you can still sign in.",
  "email-not-verified":
    "We could not create your account because that service has no confirmed email address. Confirm one there, then try again.",
  "email-in-use":
    "An account already uses the email address from the service you signed in with. Sign in to that account, then link the service from your profile.",
  "account-unavailable":
    "We could not sign you in because this account is not available. Ask an administrator for help.",
  "already-linked":
    "The service you chose is already linked to an account. Use a different one, or open your profile to see what is linked.",
});
