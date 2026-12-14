import type { AccountErrorLabels } from '../errors/AccountErrorLabels';

/*
  Voice: calm, plain, direct; not apologetic. Second person, "we" only where a mail was sent. A sentence
  names what happened or what to check and, where one exists, the next step; none names a limit, a token,
  an identifier or a server. A refusal that depends on the input says so; one that depends on whether an
  address has an account never does.
*/
const NOT_A_VALID_ADDRESS = 'Enter an email address like name@example.com.';
const WEAK_PASSWORD =
  'That password is not accepted. Use 12 to 256 characters, and not your email address.';
const TOO_MANY_ATTEMPTS = 'Too many attempts. Try again later.';
const LINK_NOT_VALID = 'This link is not valid or has expired. Request a new one.';
const APP_CANNOT_SEND_LINKS = 'This app is not set up to send you email links. Contact its owner.';
const NAME_REFUSED = 'Use a name of 1 to 80 characters.';
const REGISTRATION_CLOSED =
  'We are not creating new accounts for this app. If you already have one, you can still sign in.';
const PROVIDER_UNAVAILABLE = 'That sign-in service is not available here.';
const NOT_STARTED_HERE = 'This sign-in was not started in this tab. Start it again here.';
const STAY_SIGNED_IN_UNAVAILABLE =
  'Staying signed in on this device is not available for this app.';
const LINK_NOT_POSSIBLE = 'We could not link that service. Try a different one.';

/** The default English sentence for each failure an account page can show. */
export const ACCOUNT_ERROR_LABELS: AccountErrorLabels = Object.freeze({
  byCode: Object.freeze({
    ACCOUNT_REGISTRATION_DISABLED: REGISTRATION_CLOSED,
    ACCOUNT_REGISTRATION_INVALID_EMAIL: NOT_A_VALID_ADDRESS,
    ACCOUNT_REGISTRATION_WEAK_PASSWORD: WEAK_PASSWORD,
    ACCOUNT_REGISTRATION_INVALID_NAME: NAME_REFUSED,
    ACCOUNT_REGISTRATION_ORIGIN_REFUSED: APP_CANNOT_SEND_LINKS,
    ACCOUNT_REGISTRATION_TOO_MANY_ATTEMPTS: TOO_MANY_ATTEMPTS,
    ACCOUNT_REGISTRATION_LINK_NOT_VALID: LINK_NOT_VALID,
    PASSWORD_RECOVERY_INVALID_EMAIL: NOT_A_VALID_ADDRESS,
    PASSWORD_RECOVERY_WEAK_PASSWORD: WEAK_PASSWORD,
    PASSWORD_RECOVERY_ORIGIN_REFUSED: APP_CANNOT_SEND_LINKS,
    PASSWORD_RECOVERY_TOO_MANY_ATTEMPTS: TOO_MANY_ATTEMPTS,
    PASSWORD_RECOVERY_LINK_NOT_VALID: LINK_NOT_VALID,
    ACCOUNT_SELF_SERVICE_INVALID_NAME: NAME_REFUSED,
    ACCOUNT_SELF_SERVICE_INVALID_LOCALE: 'That language is not supported.',
    ACCOUNT_SELF_SERVICE_INVALID_AVATAR: 'That picture cannot be used.',
    ACCOUNT_SELF_SERVICE_INVALID_EMAIL: NOT_A_VALID_ADDRESS,
    ACCOUNT_SELF_SERVICE_WEAK_PASSWORD: WEAK_PASSWORD,
    ACCOUNT_SELF_SERVICE_ORIGIN_REFUSED: APP_CANNOT_SEND_LINKS,
    ACCOUNT_SELF_SERVICE_LINKED_IDENTITY_NOT_FOUND:
      'That service is no longer linked to your profile.',
    ACCOUNT_SELF_SERVICE_LAST_SIGN_IN_PATH:
      'You need at least one way to sign in. Set a password or link another service first.',
    ACCOUNT_SELF_SERVICE_REAUTHENTICATION_REQUIRED:
      'Sign in again to confirm it is you, then try once more.',
    ACCOUNT_SELF_SERVICE_PROVIDER_UNAVAILABLE: PROVIDER_UNAVAILABLE,
    ACCOUNT_SELF_SERVICE_INVALID_LINK_REQUEST:
      'We could not start linking that service. Try again.',
    ACCOUNT_SELF_SERVICE_LINK_TICKET_NOT_VALID:
      'That sign-in has expired or was already used. Start again.',
    ACCOUNT_SELF_SERVICE_IDENTITY_ALREADY_LINKED: LINK_NOT_POSSIBLE,
    ACCOUNT_SELF_SERVICE_SESSION_RESUMPTION_UNAVAILABLE: STAY_SIGNED_IN_UNAVAILABLE,
    ACCOUNT_SELF_SERVICE_TOO_MANY_ATTEMPTS: TOO_MANY_ATTEMPTS,
    SOCIAL_SIGN_IN_PROVIDER_UNAVAILABLE: PROVIDER_UNAVAILABLE,
    SOCIAL_SIGN_IN_REGISTRATION_DISABLED: REGISTRATION_CLOSED,
    SOCIAL_SIGN_IN_INVALID_REQUEST: 'We could not start that sign-in. Try again.',
    SOCIAL_SIGN_IN_ORIGIN_REFUSED: APP_CANNOT_SEND_LINKS,
    SOCIAL_SIGN_IN_TOO_MANY_ATTEMPTS: TOO_MANY_ATTEMPTS,
    SOCIAL_CALLBACK_MALFORMED:
      'We could not read the answer from that service. Start the sign-in again.',
    SOCIAL_BINDING_MISSING: NOT_STARTED_HERE,
    SOCIAL_BINDING_PURPOSE_MISMATCH: NOT_STARTED_HERE,
    SOCIAL_TICKET_MISSING:
      'We could not read the answer from that service. Start the sign-in again.',
    SOCIAL_BINDING_NOT_STORED:
      'This browser will not keep what the sign-in needs. Let this app store data, then try again.',
    AUTHENTICATION_FAILED:
      'We could not sign you in. Check your email address or account name, and your password.',
    EYWARIAN_USER_REFUSED: 'This app is not open to new accounts. Contact its owner.',
    RATE_LIMITED: TOO_MANY_ATTEMPTS,
    AUTHENTICATION_REQUIRED: 'Sign in again to continue.',
  }),
  currentPasswordRefused: 'That is not your current password.',
  connection: 'We could not reach the server. Try again when the connection is back.',
  fallback: 'We could not finish that. Try again in a moment.',
});
