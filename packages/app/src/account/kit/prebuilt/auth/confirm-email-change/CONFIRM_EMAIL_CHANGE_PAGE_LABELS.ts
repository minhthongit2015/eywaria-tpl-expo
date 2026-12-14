import { CONNECTION_LOST_LABELS } from "../feedback/CONNECTION_LOST_LABELS";
import type { ConfirmEmailChangePageLabels } from "./ConfirmEmailChangePageLabels";
import { AUTH_LANDMARK_LABEL } from "../frame/AUTH_LANDMARK_LABEL";

export const CONFIRM_EMAIL_CHANGE_PAGE_LABELS: ConfirmEmailChangePageLabels = {
  landmark: AUTH_LANDMARK_LABEL,
  connectionLost: CONNECTION_LOST_LABELS.connectionLost,
  title: "Email address change",
  checking: "Checking the link in the email.",
  confirmed: (email) => `Your account's email address is now ${email}.`,
  confirmedWithoutEmail: "Your account now uses the new email address.",
  invalid:
    "This link is not valid or has expired. You can request the change again from your profile.",
  unavailable:
    "We could not check the link in the email just now. It may still work, so try again.",
  retry: "Try again",
  profileLink: "Open your profile",
  signInLink: "Sign in",
};
