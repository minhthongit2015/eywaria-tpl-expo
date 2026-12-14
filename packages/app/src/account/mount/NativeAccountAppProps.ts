import type { NativeClientHostOptions, NativeSessionResumption } from '@eywaria-tpl-expo/client';
import type { AuthenticationTenant } from '@eywaria/eywaria-client';
import type { PropsWithChildren } from 'react';
import type { AccountMenuLabels } from '../labels/AccountMenuLabels';
import type { ResolvedAccountLabels } from '../labels/ResolvedAccountLabels';

export interface NativeAccountAppProps extends PropsWithChildren {
  /** This app's definition: registered with the server once an account is signed in. */
  readonly definition: NativeClientHostOptions['definition'];
  /** The eywarian the sign-in and the mailed links are for. */
  readonly clientId: string;
  /** The tenant an account signs in under. */
  readonly tenant: AuthenticationTenant;
  /**
   * Whether the app needs a signed-in account. False (the default) keeps the app usable signed out and offline,
   * and sign-in an addition; true holds the app's screens until there is an account.
   */
  readonly sessionRequired?: boolean;
  /** What keeps a sign-in across a relaunch on a device (the secure store); absent on the web target. */
  readonly sessionResumption?: NativeSessionResumption | undefined;
  /** Shown while a required session is being checked. */
  readonly checkingLabel?: string;
  /** Where the registry of accounts lives on the device; the definition's id when absent. One per app. */
  readonly storageNamespace?: string;
  /** The words of the account screens, over the English ones. */
  readonly labels?: Partial<ResolvedAccountLabels>;
  readonly menuLabels?: AccountMenuLabels;
}
