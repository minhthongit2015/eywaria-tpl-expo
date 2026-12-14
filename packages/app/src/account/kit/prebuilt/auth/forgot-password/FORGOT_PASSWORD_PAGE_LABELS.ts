import { CONNECTION_LOST_LABELS } from "../feedback/CONNECTION_LOST_LABELS";
import type { ForgotPasswordPageLabels } from "./ForgotPasswordPageLabels";
import { AUTH_LANDMARK_LABEL } from "../frame/AUTH_LANDMARK_LABEL";
import { ERROR_SUMMARY_LABELS } from "../feedback/ERROR_SUMMARY_LABELS";
import { RESEND_CONTROL_LABELS } from "../confirmation/RESEND_CONTROL_LABELS";

export const FORGOT_PASSWORD_PAGE_LABELS: ForgotPasswordPageLabels = {
  landmark: AUTH_LANDMARK_LABEL,
  errorSummary: ERROR_SUMMARY_LABELS,
  resend: RESEND_CONTROL_LABELS,
  title: "Reset your password",
  subtitle: "Enter your email address and we will send you a link.",
  email: "Email address",
  submit: "Send link",
  submitting: "Sending",
  backToSignIn: "Sign in",
  emailEmpty: "Enter your email address.",
  emailShape: "Enter an email address like name@example.com.",
  confirmationTitle: "Check your email",
  confirmation: (email) =>
    `If an account uses ${email}, we sent a link to choose a new password. Check your spam folder if you do not see it.`,
  failed: "We could not send the link. Try again in a moment.",
  ...CONNECTION_LOST_LABELS,
};
