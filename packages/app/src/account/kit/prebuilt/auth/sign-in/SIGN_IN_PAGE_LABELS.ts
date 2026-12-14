import { CONNECTION_LOST_LABELS } from "../feedback/CONNECTION_LOST_LABELS";
import { ALREADY_SIGNED_IN_LABELS } from "./already-signed-in/ALREADY_SIGNED_IN_LABELS";
import type { SignInPageLabels } from "./SignInPageLabels";
import { AUTH_LANDMARK_LABEL } from "../frame/AUTH_LANDMARK_LABEL";
import { ERROR_SUMMARY_LABELS } from "../feedback/ERROR_SUMMARY_LABELS";
import { PASSWORD_FIELD_LABELS } from "../password/PASSWORD_FIELD_LABELS";
import { SOCIAL_BUTTONS_LABELS } from "../social/SOCIAL_BUTTONS_LABELS";

export const SIGN_IN_PAGE_LABELS: SignInPageLabels = {
  alreadySignedIn: ALREADY_SIGNED_IN_LABELS,
  landmark: AUTH_LANDMARK_LABEL,
  errorSummary: ERROR_SUMMARY_LABELS,
  passwordField: PASSWORD_FIELD_LABELS,
  social: SOCIAL_BUTTONS_LABELS,
  title: "Sign in",
  subtitle: "Use your email address and password.",
  identifier: "Email address",
  password: "Password",
  submit: "Sign in",
  submitting: "Signing in",
  forgotPassword: "Forgot your password?",
  noAccount: "No account yet?",
  register: "Create an account",
  identifierEmpty: "Enter your email address.",
  passwordEmpty: "Enter your password.",
  failed: "We could not sign you in. Check your email address and password.",
  ...CONNECTION_LOST_LABELS,
};
