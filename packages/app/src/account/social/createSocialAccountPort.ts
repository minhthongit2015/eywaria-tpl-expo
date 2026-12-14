import {
  beginSocialLink,
  beginSocialSignIn,
  completeSocialLink,
  listSocialProviders,
  redeemSocialTicket,
  SocialBindingPurpose,
  SocialFlowError,
  SocialFlowErrorCode,
  SocialSignInPurpose,
  type AnyEywariaClient,
  type SocialBindingStore,
} from '@eywaria/eywaria-client-core';
import { OneShotSocialBindingStoreImpl } from './OneShotSocialBindingStoreImpl';
import type { SocialAccountPort } from './SocialAccountPort';

/**
 * The provider flows over the client's helpers. The binding of a started flow (what it was for, the proof the
 * return must match) is kept in `store` between the start and the return, which on the web target is the tab's
 * own storage; `deviceIdOf` names the install on a sign-in, as the password sign-in does.
 */
export function createSocialAccountPort(
  client: AnyEywariaClient,
  store: SocialBindingStore,
  deviceIdOf?: () => Promise<string | undefined>,
): SocialAccountPort {
  return {
    listProviders: async (clientId) =>
      (await listSocialProviders(client, clientId === undefined ? {} : { clientId })).providers,
    begin: (provider, target, register = false) =>
      beginSocialSignIn(client, {
        ...target,
        provider,
        purpose: register ? SocialSignInPurpose.REGISTER : SocialSignInPurpose.SIGN_IN,
        store,
      }),
    beginLink: (provider, target, currentPassword) =>
      beginSocialLink(client, {
        ...target,
        provider,
        store,
        ...(currentPassword === undefined ? {} : { currentPassword }),
      }),
    pendingKind: async () => {
      const binding = await store.take();
      if (binding === undefined) return undefined;
      await store.save(binding);
      return binding.purpose === SocialBindingPurpose.LINK ? 'linked' : 'signed-in';
    },
    redeem: async (ticket) => {
      const binding = await store.take();
      if (binding === undefined) {
        throw new SocialFlowError(
          SocialFlowErrorCode.BINDING_MISSING,
          'This sign-in was not started here, or it has already been used. Start again.',
        );
      }
      const taken = new OneShotSocialBindingStoreImpl(binding);
      if (binding.purpose === SocialBindingPurpose.LINK) {
        await completeSocialLink(client, { ticket, store: taken });
        return 'linked';
      }
      const deviceId = await deviceIdOf?.();
      await redeemSocialTicket(client, {
        ticket,
        store: taken,
        ...(deviceId === undefined ? {} : { deviceId }),
      });
      return 'signed-in';
    },
  };
}
