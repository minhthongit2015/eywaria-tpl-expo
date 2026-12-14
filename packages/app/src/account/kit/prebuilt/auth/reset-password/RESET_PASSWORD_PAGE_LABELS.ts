import { CONNECTION_LOST_LABELS } from "../feedback/CONNECTION_LOST_LABELS";
import type { ResetPasswordPageLabels } from "./ResetPasswordPageLabels";
import { AUTH_LANDMARK_LABEL } from "../frame/AUTH_LANDMARK_LABEL";
import { ERROR_SUMMARY_LABELS } from "../feedback/ERROR_SUMMARY_LABELS";
import { PASSWORD_FIELD_LABELS } from "../password/PASSWORD_FIELD_LABELS";
import { PASSWORD_HINT_LABELS } from "../password/PASSWORD_HINT_LABELS";

export const RESET_PASSWORD_PAGE_LABELS: ResetPasswordPageLabels = {
  landmark: AUTH_LANDMARK_LABEL,
  errorSummary: ERROR_SUMMARY_LABELS,
  passwordField: PASSWORD_FIELD_LABELS,
  passwordHint: PASSWORD_HINT_LABELS,
  checkingTitle: "Checking your link",
  checking: "Checking the link from your email.",
  title: "Choose a new password",
  forAccount: (maskedEmail) => `This changes the password for ${maskedEmail}.`,
  forYourAccount: "This changes the password for your account.",
  newPassword: "New password",
  submit: "Change password",
  submitting: "Changing",
  passwordEmpty: "Enter a new password.",
  passwordShort: (minLength) => `Use at least ${minLength} characters.`,
  passwordLong: (maxLength) => `Too long. Use ${maxLength} characters at most.`,
  failed: "We could not change your password. Try again in a moment.",
  changedTitle: "Password changed",
  changed: "Your password was changed. Sign in with the new one.",
  signIn: "Sign in",
  invalidTitle: "Link not valid",
  invalid: "This link is not valid or has expired. You can request a new one.",
  getNewLink: "Request a link",
  unavailableTitle: "Could not check your link",
  unavailable:
    "We could not check the link from your email just now. It may still work, so try again.",
  retry: "Try again",
  ...CONNECTION_LOST_LABELS,
};
