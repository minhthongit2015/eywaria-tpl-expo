import type { AnyEywariaClient } from '@eywaria/eywaria-client-core';
import type { NativeAccountsController, NativeAccountsSnapshot } from '@eywaria-tpl-expo/client';
import type { NativeAccountsConfig } from '../state/NativeAccountsConfig';
import type { AccountPageId } from '../kit/account/paths/AccountPageId';
import type { ResolvedAccountLabels } from '../labels/ResolvedAccountLabels';
import type { SocialAccountPort, SocialIntentKind, SocialProviderId } from '../social';

/** What an account screen needs of the app, gathered once so no screen reaches for it piece by piece. */
export interface AccountScreen {
  readonly controller: NativeAccountsController;
  readonly snapshot: NativeAccountsSnapshot;
  readonly config: NativeAccountsConfig;
  readonly labels: ResolvedAccountLabels;
  /** The client of the active account: the one every account call of the screen goes through. */
  readonly client: AnyEywariaClient;
  /** The sentence for any failure of an account call. */
  readonly describeError: (error: unknown) => string;
  /** Who the server is told the mailed links belong to, and where they come back to. */
  readonly returnTarget: { readonly clientId: string; readonly returnOrigin?: string };
  /** Where the person was headed when they came to the screen, if anywhere. */
  readonly returnTo: string | undefined;
  readonly pathOf: (page: AccountPageId) => string;
  /** The path of an account screen that keeps the place to come back to. */
  readonly pathKeepingReturnTo: (page: AccountPageId) => string;
  /** Goes to a path of the app, keeping the screen in the back stack. */
  readonly navigate: (path: string) => void;
  /** Goes to a path of the app in place of this screen. */
  readonly replace: (path: string) => void;
  /** Leaves a screen that has done its job (a sign-in): to where the person was headed, or the start. */
  readonly leaveTo: (returnTo: string | undefined) => void;
  readonly social: SocialAccountPort;
  readonly startSocial: (
    intent: SocialIntentKind,
    provider: SocialProviderId,
    currentPassword?: string,
  ) => Promise<void>;
}
