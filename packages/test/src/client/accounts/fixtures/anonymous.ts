import {
  ClientAuthenticationStatus,
  type ClientAuthenticationState,
} from '@eywaria/authentication-rpc';

/** The authentication state a client announces when nobody is signed in. */
export const anonymous = {
  status: ClientAuthenticationStatus.ANONYMOUS,
} as ClientAuthenticationState;
