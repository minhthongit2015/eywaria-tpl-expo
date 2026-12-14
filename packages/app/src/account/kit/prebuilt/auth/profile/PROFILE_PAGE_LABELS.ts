import { CHANGE_PASSWORD_PANEL_LABELS } from "../change-password/CHANGE_PASSWORD_PANEL_LABELS";
import { SOCIAL_BUTTONS_LABELS } from "../social/SOCIAL_BUTTONS_LABELS";
import type { ProfilePageLabels } from "./ProfilePageLabels";

export const PROFILE_PAGE_LABELS: ProfilePageLabels = {
  ...CHANGE_PASSWORD_PANEL_LABELS,
  social: SOCIAL_BUTTONS_LABELS,
  title: "Your profile",
  tabsLabel: "Profile sections",
  tabProfile: "Profile",
  tabSecurity: "Sign-in and security",
  loadingProfile: "Loading your profile",
  retryLoad: "Try again",

  detailsHeading: "Your name",
  displayName: "Display name",
  displayNameEmpty: "Enter your name.",
  displayNameLong: (max) => `Too long. Use ${max} characters at most.`,
  saveDetails: "Save",
  savingDetails: "Saving",
  detailsSaved: "Saved",
  detailsFailed: "We could not save your name. Try again in a moment.",

  emailHeading: "Email address",
  currentEmail: "Current address",
  noEmail: "No email address on this account.",
  emailVerified: "Verified",
  emailNotVerified: "Not verified",
  emailPending: (pending) =>
    `We sent a link to ${pending}. Your current address stays in use until you open the link.`,
  newEmail: "New email address",
  emailEmpty: "Enter an email address.",
  emailShape: "Enter an email address like name@example.com.",
  changeEmail: "Change email address",
  changingEmail: "Sending",
  emailChangeSent:
    "If that address can be used, we sent it a link. Your current address stays in use until you open the link.",
  changeEmailAgain: "Use another address",
  emailChangeFailed: "We could not send the link. Try again in a moment.",

  methodsHeading: "Ways to sign in",
  linkedAccounts: "Linked services",
  noIdentities: "No services are linked yet.",
  linkGroup: "Link another service",
  providerName: (provider) =>
    provider === "google" || provider === "facebook"
      ? SOCIAL_BUTTONS_LABELS.providerName[provider]
      : provider,
  linkedOn: (date) => `Linked on ${date}`,
  unlink: "Unlink",
  unlinkNamed: (provider, subject) => `Unlink ${provider}, ${subject}`,
  unlinkConfirm: (provider) =>
    `Unlink ${provider}? You will not be able to sign in with it unless you link it again.`,
  confirmUnlink: "Yes, unlink",
  unlinking: "Unlinking",
  cancel: "Cancel",
  unlinked: (provider) => `${provider} is no longer linked.`,
  unlinkFailed: "We could not unlink the service. Try again in a moment.",
  linkFailed: "We could not link the service. Try again in a moment.",
  reauthExplanation: (provider) =>
    `Linking ${provider} needs a recent sign-in. Enter your password, or sign out and sign in again.`,
  reauthSubmit: "Link service",
  reauthSubmitting: "Linking",
};
