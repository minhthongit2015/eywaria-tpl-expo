import { ERROR_SUMMARY_LABELS } from "../feedback/ERROR_SUMMARY_LABELS";
import { PASSWORD_FIELD_LABELS } from "../password/PASSWORD_FIELD_LABELS";
import { PASSWORD_HINT_LABELS } from "../password/PASSWORD_HINT_LABELS";
import type { ChangePasswordPanelLabels } from "./ChangePasswordPanelLabels";

export const CHANGE_PASSWORD_PANEL_LABELS: ChangePasswordPanelLabels = {
  errorSummary: ERROR_SUMMARY_LABELS,
  passwordField: PASSWORD_FIELD_LABELS,
  passwordHint: PASSWORD_HINT_LABELS,
  passwordHeading: "Password",
  currentPassword: "Current password",
  currentPasswordEmpty: "Enter your current password.",
  newPassword: "New password",
  newPasswordEmpty: "Enter a new password.",
  newPasswordShort: (min) => `Use at least ${min} characters.`,
  newPasswordLong: (max) => `Too long. Use ${max} characters at most.`,
  changePassword: "Change password",
  changingPassword: "Changing",
  passwordChanged: "Your password was changed.",
  passwordChangeFailed: "We could not change your password. Try again in a moment.",
  passwordNotSet:
    "Your account has no password. Changing your email address or password needs one.",
};
