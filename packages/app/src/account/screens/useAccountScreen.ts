import {
  MemorySocialBindingStoreImpl,
  WebStorageSocialBindingStoreImpl,
} from '@eywaria/eywaria-client-core';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useMemo } from 'react';
import { describeAccountError } from '../kit/account/errors/describeAccountError';
import { accountPagePath } from '../kit/account/paths/accountPagePath';
import { pathKeepingReturnTo } from '../paths/pathKeepingReturnTo';
import { returnToOfParam } from '../paths/returnToOfParam';
import { createSocialAccountPort } from '../social/createSocialAccountPort';
import { leaveForProvider } from '../social/leaveForProvider';
import { WebStorageSocialReturnTargetStoreImpl } from '../social/WebStorageSocialReturnTargetStoreImpl';
import { useNativeAccounts } from '../state/useNativeAccounts';
import type { AccountScreen } from './AccountScreen';

/**
 * Everything an account screen needs of the app, for the active account: its client, the words, the failure
 * sentences, the place to come back to, the way to move, the provider flows. Called by a screen that is drawn
 * only while the accounts are ready (`AccountScreenShell` sees to it).
 */
export function useAccountScreen(): AccountScreen {
  const { controller, snapshot, config } = useNativeAccounts();
  const router = useRouter();
  const params = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const returnTo = returnToOfParam(params.returnTo);
  const { labels, clientId, returnOrigin, onDevice } = config;

  // The client of the active account: the same object until the active account changes.
  const accountClient = useMemo(() => controller.activeClient(), [controller, snapshot.activeSlot]);
  const client = accountClient.client;

  const describeError = useMemo(() => describeAccountError(labels.errors), [labels]);
  const returnTargets = useMemo(() => new WebStorageSocialReturnTargetStoreImpl(), []);
  const social = useMemo(
    () =>
      createSocialAccountPort(
        client,
        onDevice ? new MemorySocialBindingStoreImpl() : new WebStorageSocialBindingStoreImpl(),
        () => controller.deviceIdOf(),
      ),
    [client, controller, onDevice],
  );

  const returnTarget = { clientId, ...(returnOrigin === undefined ? {} : { returnOrigin }) };
  const navigate = (path: string): void => router.push(path as Href);
  const replace = (path: string): void => router.replace(path as Href);

  return {
    controller,
    snapshot,
    config,
    labels,
    client,
    describeError,
    returnTarget,
    returnTo,
    pathOf: (page) => accountPagePath(page),
    pathKeepingReturnTo: (page) => pathKeepingReturnTo(accountPagePath(page), returnTo),
    navigate,
    replace,
    leaveTo: (destination) => replace(destination ?? '/'),
    social,
    startSocial: async (intent, provider, currentPassword) => {
      const authorization =
        intent === 'link'
          ? await social.beginLink(provider, returnTarget, currentPassword)
          : await social.begin(provider, returnTarget, intent === 'register');
      // Only a sign-in or a registration returns to where the person was headed; a link returns to the profile.
      // Kept once the provider accepted the start, so a refused start leaves nothing behind.
      returnTargets.keep(intent === 'link' ? undefined : returnTo);
      leaveForProvider(authorization.authorizationUrl);
    },
  };
}
