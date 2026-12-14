import { DEFAULT_ACCOUNT_BASE_PATH } from '../kit/account/paths/DEFAULT_ACCOUNT_BASE_PATH';
import { accountPagePath } from '../kit/account/paths/accountPagePath';
import { RETURN_PARAM } from './RETURN_PARAM';
import { returnTargetOf } from './returnTargetOf';

/**
 * The link to the sign-in screen that brings the person back to `from` (a path of this app) afterwards.
 *
 * From an account screen the place to come back to is not that screen: wrapping an account page into its own
 * `returnTo` grew the address on every press of "Sign in" and lost the place the person was really on. So from
 * an account screen, or from the start, the link carries nothing.
 */
export function signInHrefFrom(from: string): string {
  const signIn = accountPagePath('sign-in');
  const onAccountScreen =
    from === DEFAULT_ACCOUNT_BASE_PATH ||
    from.startsWith(`${DEFAULT_ACCOUNT_BASE_PATH}/`) ||
    from.startsWith(`${DEFAULT_ACCOUNT_BASE_PATH}?`);
  const target = onAccountScreen ? undefined : returnTargetOf(from);
  return target === undefined ? signIn : `${signIn}?${RETURN_PARAM}=${encodeURIComponent(target)}`;
}
