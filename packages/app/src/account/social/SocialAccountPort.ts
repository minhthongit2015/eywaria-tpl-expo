import type {
  ReturnTargetInput,
  SocialAuthorization,
  SocialProviderDescription,
} from '@eywaria/eywaria-client-core';
import type { SocialReturnKind } from './SocialReturnKind';

/** What the screens call of the provider flows, and nothing more. */
export interface SocialAccountPort {
  listProviders(clientId?: string): Promise<readonly SocialProviderDescription[]>;
  begin(
    provider: string,
    target: ReturnTargetInput,
    register?: boolean,
  ): Promise<SocialAuthorization>;
  /** What the pending return will complete, without spending it. */
  pendingKind(): Promise<SocialReturnKind | undefined>;
  /** Spends the provider's ticket and completes the flow it was started for. */
  redeem(ticket: string): Promise<SocialReturnKind>;
  beginLink(
    provider: string,
    target: ReturnTargetInput,
    currentPassword?: string,
  ): Promise<SocialAuthorization>;
}
