import { useEffect, useState } from 'react';
import { isSocialProviderId } from '../social/isSocialProviderId';
import type { SocialProviderId } from '../social/SocialProviderId';
import type { AccountScreen } from './AccountScreen';

/**
 * The sign-in services the server offers this app, asked once when a screen that draws their buttons opens.
 *
 * Two cases draw none, and the password sign-in is never held up by either:
 * - On a device. A provider sends the person back to a web page of the app's registered origin, and a device
 *   has no page for it to come back to, so a button there would leave and never return.
 * - On the web target for an account that is not the default one. The page that receives the return opens on the
 *   default account (the address of an account carries no slot here), so a service started for another account
 *   would sign in or link to the wrong one.
 *
 * A refused or failed ask draws none either.
 */
export function useSocialProviders(screen: AccountScreen): readonly SocialProviderId[] {
  const [providers, setProviders] = useState<readonly SocialProviderId[]>([]);
  const { onDevice, clientId } = screen.config;
  const { social } = screen;
  const eligible = !onDevice && screen.snapshot.activeSlot === screen.snapshot.defaultSlot;

  useEffect(() => {
    if (!eligible) return undefined;
    let alive = true;
    social.listProviders(clientId).then(
      (found) => {
        if (alive) setProviders(found.map(({ id }) => id).filter(isSocialProviderId));
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [eligible, clientId, social]);

  return eligible ? providers : [];
}
