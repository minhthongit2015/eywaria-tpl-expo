import type {
  AccountRegistrationErrorCode,
  AccountSelfServiceErrorCode,
  PasswordRecoveryErrorCode,
  SocialFlowErrorCode,
  SocialSignInErrorCode,
} from '@eywaria/eywaria-client-core';

/**
 * Every code an account page can be refused with: the three code sets of the account services, the
 * social sign-in's, and the four the sign-in and a signed-out call answer with (the last of them, `EYWARIAN_USER_REFUSED`, is an app that does not admit this person). A connection failure and
 * anything unrecognised are not codes of the server and have their own sentences.
 */
export type AccountErrorCode =
  | AccountRegistrationErrorCode
  | PasswordRecoveryErrorCode
  | AccountSelfServiceErrorCode
  | SocialSignInErrorCode
  | SocialFlowErrorCode
  | 'AUTHENTICATION_FAILED'
  | 'EYWARIAN_USER_REFUSED'
  | 'RATE_LIMITED'
  | 'AUTHENTICATION_REQUIRED';
