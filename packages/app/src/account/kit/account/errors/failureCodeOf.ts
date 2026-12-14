import { SignInError } from '@eywaria/eywaria-client-core';
import { errorCodeOf } from '../../client/errorCodeOf';
import type { AccountErrorCode } from './AccountErrorCode';

/**
 * The code a failure is told by.
 *
 * A refused sign-in is a `SignInError` that carries the server's answer as a state, not a code: every
 * refusal but a rate limit and an app that does not admit the person (`EYWARIAN_USER_REFUSED`, answered only after
 * the password was proven, so it tells no one whether an address has an account) is `AUTHENTICATION_FAILED`, because the server answers the same for a wrong
 * password and for no such account, and the page must not tell them apart either. Everything else
 * carries its code (`error.code`, through the cause chain).
 */
export function failureCodeOf(error: unknown): string | undefined {
  if (error instanceof SignInError) {
    const stated = (error.state as { readonly error?: { readonly code?: unknown } }).error?.code;
    const limited: AccountErrorCode = 'RATE_LIMITED';
    const notAdmitted: AccountErrorCode = 'EYWARIAN_USER_REFUSED';
    return stated === limited || stated === notAdmitted ? stated : 'AUTHENTICATION_FAILED';
  }
  return errorCodeOf(error);
}
