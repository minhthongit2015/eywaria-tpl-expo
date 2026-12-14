/**
 * What this launch knows of one remembered account's session.
 *
 * Three answers rather than two, because "not asked yet" is not "signed out": an account that has not been opened since
 * the app started has no live client to ask, and showing it as signed out would be a claim nobody checked.
 *
 * - `signed-in`: the server confirmed a session for it.
 * - `signed-out`: the server answered, and there is none any more (it expired, was ended elsewhere or was revoked).
 * - `unknown`: nothing asked yet. Switching to it asks.
 */
export type NativeAccountStatus = 'signed-in' | 'signed-out' | 'unknown';
