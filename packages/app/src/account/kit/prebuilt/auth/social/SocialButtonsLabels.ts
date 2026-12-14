import type { SocialIntent } from "./SocialIntent";

/** The words of the social buttons. */
export interface SocialButtonsLabels {
  /** The separator between the form and the buttons. */
  readonly divider: string;
  /** Name of the group of buttons. */
  readonly groupLabel: string;
  /** Provider names, as the buttons say them. */
  readonly providerName: Readonly<Record<"google" | "facebook", string>>;
  /** The button's words for each intent, given the provider's name. */
  readonly action: Readonly<Record<SocialIntent, (provider: string) => string>>;
  /** The button's words while its provider is opening. */
  readonly opening: (provider: string) => string;
}
