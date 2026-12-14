import {
  AccountRegistrationErrorCode,
  AccountSelfServiceErrorCode,
  PasswordRecoveryErrorCode,
  SocialFlowErrorCode,
  SocialSignInErrorCode,
} from '@eywaria/eywaria-client-core';
import type { AccountErrorCode } from './AccountErrorCode';

/** Every `AccountErrorCode`, for a table that must answer each one (a test reads it to prove the sentences are complete). */
export const ACCOUNT_ERROR_CODES: readonly AccountErrorCode[] = Object.freeze([
  ...Object.values(AccountRegistrationErrorCode),
  ...Object.values(PasswordRecoveryErrorCode),
  ...Object.values(AccountSelfServiceErrorCode),
  ...Object.values(SocialSignInErrorCode),
  ...Object.values(SocialFlowErrorCode),
  'AUTHENTICATION_FAILED',
  'EYWARIAN_USER_REFUSED',
  'RATE_LIMITED',
  'AUTHENTICATION_REQUIRED',
] as const);
