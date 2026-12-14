import { CONNECTION_LOST_LABELS } from "../feedback/CONNECTION_LOST_LABELS";
import type { RegisterPageLabels } from "./RegisterPageLabels";
import { AUTH_LANDMARK_LABEL } from "../frame/AUTH_LANDMARK_LABEL";
import { ERROR_SUMMARY_LABELS } from "../feedback/ERROR_SUMMARY_LABELS";
import { PASSWORD_FIELD_LABELS } from "../password/PASSWORD_FIELD_LABELS";
import { PASSWORD_HINT_LABELS } from "../password/PASSWORD_HINT_LABELS";
import { SOCIAL_BUTTONS_LABELS } from "../social/SOCIAL_BUTTONS_LABELS";
import { RESEND_CONTROL_LABELS } from "../confirmation/RESEND_CONTROL_LABELS";

export const REGISTER_PAGE_LABELS: RegisterPageLabels = {
  landmark: AUTH_LANDMARK_LABEL,
  errorSummary: ERROR_SUMMARY_LABELS,
  passwordField: PASSWORD_FIELD_LABELS,
  passwordHint: PASSWORD_HINT_LABELS,
  social: SOCIAL_BUTTONS_LABELS,
  resend: RESEND_CONTROL_LABELS,
  title: "Create an account",
  subtitle: "We will email you a link to finish.",
  checking: "Checking if you can create an account.",
  closedTitle: "New accounts are not available for this app",
  closed:
    "We are not creating new accounts for this app. If you already have one, you can still sign in.",
  unavailableTitle: "Could not check account creation",
  unavailable:
    "We could not check whether you can create an account just now. Try again.",
  retry: "Try again",
  displayName: "Display name",
  email: "Email address",
  password: "Password",
  submit: "Create account",
  submitting: "Creating account",
  displayNameEmpty: "Enter your name.",
  displayNameLong: (max) => `Too long. Use ${max} characters at most.`,
  emailEmpty: "Enter your email address.",
  emailShape: "Enter an email address like name@example.com.",
  passwordEmpty: "Enter a password.",
  passwordShort: (min) => `Use at least ${min} characters.`,
  passwordLong: (max) => `Too long. Use ${max} characters at most.`,
  failed: "We could not create your account. Try again in a moment.",
  sentTitle: "Check your email",
  sent: (email) =>
    `If a new account can use ${email}, we sent a link to that address. Open the link to finish.`,
  signInPrompt: "Already have an account?",
  signIn: "Sign in",
  ...CONNECTION_LOST_LABELS,
};
