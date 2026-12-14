import type { SocialButtonsLabels } from "./SocialButtonsLabels";

export const SOCIAL_BUTTONS_LABELS: SocialButtonsLabels = {
  divider: "or",
  groupLabel: "Other ways to continue",
  providerName: { google: "Google", facebook: "Facebook" },
  action: {
    "sign-in": (provider) => `Sign in with ${provider}`,
    register: (provider) => `Create account with ${provider}`,
    link: (provider) => `Link ${provider}`,
  },
  opening: (provider) => `Opening ${provider}`,
};
