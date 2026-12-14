import { useMemo } from 'react';
import { useSocialRedemption } from '../hooks/useSocialRedemption';
import { knownAccountErrorOf } from '../kit/account/errors/knownAccountErrorOf';
import { useLinkFragment } from '../link/useLinkFragment';
import { socialCallbackOf } from '../link/socialCallbackOf';
import { pathKeepingReturnTo } from '../paths/pathKeepingReturnTo';
import { WebStorageSocialReturnTargetStoreImpl } from '../social/WebStorageSocialReturnTargetStoreImpl';
import { AccountBody, AccountButton, AccountHeading, AccountProgress } from '../ui';
import { AccountScreenShell } from './AccountScreenShell';
import { useAccountScreen } from './useAccountScreen';

function SocialCallbackContent() {
  const screen = useAccountScreen();
  const { labels, social } = screen;
  const words = labels.socialCallback;
  const link = useLinkFragment();
  const known = useMemo(() => knownAccountErrorOf(labels.errors), [labels]);
  // Taken once, as the screen opens: it is spent with the return and cannot go stale.
  const returnTo = useMemo(() => new WebStorageSocialReturnTargetStoreImpl().take(), []);
  const outcome = useMemo(() => socialCallbackOf(link.fragment), [link.fragment]);
  const redemption = useSocialRedemption({
    port: social,
    outcome,
    ready: link.resolved,
    sentenceOfReturn: (code) => labels.socialCallbackFailures[code],
    sentenceOfFailure: known,
    onRedeemed: (kind) => {
      if (kind === 'linked') screen.replace(screen.pathOf('profile'));
      else screen.leaveTo(returnTo);
    },
  });
  // After a failure the way back to the sign-in keeps where the person was headed.
  const signInPath = pathKeepingReturnTo(screen.pathOf('sign-in'), returnTo);
  const linking = redemption.flow === 'linked';

  return (
    <>
      <AccountHeading>{linking ? words.linkTitle : words.title}</AccountHeading>
      {redemption.phase === 'redeeming' ? (
        <AccountProgress label={linking ? words.linkRedeeming : words.redeeming} />
      ) : (
        <>
          <AccountBody tone="strong">
            {redemption.failure ?? (linking ? words.linkFailed : words.failed)}
          </AccountBody>
          {linking ? (
            <AccountButton
              label={words.profileLink}
              onPress={() => screen.replace(screen.pathOf('profile'))}
            />
          ) : (
            <>
              <AccountButton label={words.retry} onPress={() => screen.replace(signInPath)} />
              <AccountButton
                variant="link"
                label={words.signInLink}
                onPress={() => screen.replace(signInPath)}
              />
            </>
          )}
        </>
      )}
    </>
  );
}

/** The screen a provider's return lands on: it completes the sign-in or the link the person started, or says why it could not. */
export function SocialCallbackScreen() {
  return (
    <AccountScreenShell>
      <SocialCallbackContent />
    </AccountScreenShell>
  );
}
