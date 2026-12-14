import type { AuthenticationTenant } from '@eywaria/eywaria-client';
import type { AccountMenuLabels } from '../labels/AccountMenuLabels';
import type { ResolvedAccountLabels } from '../labels/ResolvedAccountLabels';

/** What the account screens and the menu need to know that is the app's, not the accounts': its identity and its words. */
export interface NativeAccountsConfig {
  /** The eywarian the sign-in is for (what the server's client policy and the registration name). */
  readonly clientId: string;
  /** The tenant an account signs in under. */
  readonly tenant: AuthenticationTenant;
  /**
   * The web origin the mailed links come back to. Absent only where the page's own origin is used (the web
   * target) or where none is known (a production device build that did not say), and then a screen that sends
   * mail says it cannot.
   */
  readonly returnOrigin: string | undefined;
  readonly labels: ResolvedAccountLabels;
  readonly menuLabels: AccountMenuLabels;
  /** Whether the app runs on a device (not in a browser page): where a provider's return cannot come back to it. */
  readonly onDevice: boolean;
  /** Whether the app needs a signed-in account (the mount's `sessionRequired`). */
  readonly sessionRequired: boolean;
}
