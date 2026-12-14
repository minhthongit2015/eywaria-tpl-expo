import { CONNECTION_LOST_LABELS } from "../feedback/CONNECTION_LOST_LABELS";
import type { VerifyEmailPageLabels } from "./VerifyEmailPageLabels";
import { AUTH_LANDMARK_LABEL } from "../frame/AUTH_LANDMARK_LABEL";
import { ERROR_SUMMARY_LABELS } from "../feedback/ERROR_SUMMARY_LABELS";
import { RESEND_CONTROL_LABELS } from "../confirmation/RESEND_CONTROL_LABELS";

export const VERIFY_EMAIL_PAGE_LABELS: VerifyEmailPageLabels = {
  landmark: AUTH_LANDMARK_LABEL,
  errorSummary: ERROR_SUMMARY_LABELS,
  resend: RESEND_CONTROL_LABELS,
  connectionLost: CONNECTION_LOST_LABELS.connectionLost,
  checkingTitle: "Verifying your email address",
  checking: "Checking your link.",
  verifiedTitle: "Email address verified",
  verified: "Your email address is verified.",
  verifiedFor: (email) => `${email} is verified.`,
  signInClosed: "This app is not open to new accounts. Contact its owner.",
  invalidTitle: "Link not valid",
  invalid: "This link is not valid or has expired.",
  invalidCanResend: "Enter your email address and we will send a new one.",
  invalidCannotResend:
    "Create your account again for a new link, or sign in if you already verified.",
  unavailableTitle: "Could not check your link",
  unavailable:
    "We could not check your link just now. It may still work, so try again.",
  retry: "Try again",
  email: "Email address",
  submit: "Send new link",
  submitting: "Sending",
  emailEmpty: "Enter your email address.",
  emailShape: "Enter an email address like name@example.com.",
  failed: "We could not send a new link. Try again in a moment.",
  sentTitle: "Check your email",
  sent: (email) =>
    `If this address is waiting to be verified, we sent a new link to ${email}. Open the link to finish.`,
  signInPrompt: "Already verified?",
  signIn: "Sign in",
};
