import {
  ClientAuthenticationStatus,
  type ClientAuthenticatedSession,
  type ClientAuthenticationState,
} from '@eywaria/authentication-rpc';

/** The authentication state a client announces when `subjectId` is signed in. */
export function authenticated(
  subjectId: string,
  status: ClientAuthenticationStatus = ClientAuthenticationStatus.AUTHENTICATED,
): ClientAuthenticationState {
  return {
    status,
    session: { subject: { id: subjectId } } as unknown as ClientAuthenticatedSession,
  } as unknown as ClientAuthenticationState;
}
