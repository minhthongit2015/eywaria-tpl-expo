import { AuthenticationClientKind } from '@eywaria/authentication-core';

/**
 * The client kind a sign-in of this app presents as. A native-shaped kind exists (`NATIVE`), but no server client
 * policy admits an app under it yet, and a person at a screen must never present as a `SERVICE` (the helper's
 * default), so this is the kind the web kit sends and the Capacitor template sends too. Moving it is one edit
 * here and one in the server's policy for this eywarian.
 */
export const ACCOUNT_CLIENT_KIND = AuthenticationClientKind.BROWSER;
