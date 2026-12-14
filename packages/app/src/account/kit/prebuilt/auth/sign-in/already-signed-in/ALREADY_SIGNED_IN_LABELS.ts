import type { AlreadySignedInLabels } from "./AlreadySignedInLabels";

export const ALREADY_SIGNED_IN_LABELS: AlreadySignedInLabels = {
  title: "You are signed in",
  as: (who) => `Signed in as ${who}.`,
  anonymous: "You are already signed in. No action needed.",
  stays: (who) => `You stay signed in as ${who} until you switch.`,
  staysAnonymous: "You stay signed in until you switch.",
  continueAs: (who) => `Continue as ${who}`,
  continue: "Continue",
  addAccount: "Sign in with a different account",
  continuing: "Taking you to the app…",
  continuingTo: (destination) => `Taking you to ${destination}…`,
};
