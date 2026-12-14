import { ACCOUNT_ERROR_LABELS } from '../kit/account/labels/ACCOUNT_ERROR_LABELS';
import { SOCIAL_CALLBACK_FAILURES } from '../kit/prebuilt/auth/social-callback/SOCIAL_CALLBACK_FAILURES';
import { CONFIRM_EMAIL_CHANGE_PAGE_LABELS } from '../kit/prebuilt/auth/confirm-email-change/CONFIRM_EMAIL_CHANGE_PAGE_LABELS';
import { FORGOT_PASSWORD_PAGE_LABELS } from '../kit/prebuilt/auth/forgot-password/FORGOT_PASSWORD_PAGE_LABELS';
import { PROFILE_PAGE_LABELS } from '../kit/prebuilt/auth/profile/PROFILE_PAGE_LABELS';
import { REGISTER_PAGE_LABELS } from '../kit/prebuilt/auth/register/REGISTER_PAGE_LABELS';
import { RESET_PASSWORD_PAGE_LABELS } from '../kit/prebuilt/auth/reset-password/RESET_PASSWORD_PAGE_LABELS';
import { SOCIAL_CALLBACK_PAGE_LABELS } from '../kit/prebuilt/auth/social-callback/SOCIAL_CALLBACK_PAGE_LABELS';
import { VERIFY_EMAIL_PAGE_LABELS } from '../kit/prebuilt/auth/verify-email/VERIFY_EMAIL_PAGE_LABELS';
import { ACCOUNT_APP_LABELS } from './ACCOUNT_APP_LABELS';
import { ACCOUNT_SIGN_IN_LABELS } from './ACCOUNT_SIGN_IN_LABELS';
import type { ResolvedAccountLabels } from './ResolvedAccountLabels';

/** The default English words of the account screens: the pages' own, the sentence for every failure, the notices. */
export const ACCOUNT_LABELS: ResolvedAccountLabels = Object.freeze({
  signIn: ACCOUNT_SIGN_IN_LABELS,
  profile: PROFILE_PAGE_LABELS,
  socialCallback: SOCIAL_CALLBACK_PAGE_LABELS,
  register: REGISTER_PAGE_LABELS,
  confirmEmailChange: CONFIRM_EMAIL_CHANGE_PAGE_LABELS,
  forgotPassword: FORGOT_PASSWORD_PAGE_LABELS,
  resetPassword: RESET_PASSWORD_PAGE_LABELS,
  verifyEmail: VERIFY_EMAIL_PAGE_LABELS,
  errors: ACCOUNT_ERROR_LABELS,
  socialCallbackFailures: SOCIAL_CALLBACK_FAILURES,
  profileSignedOutNotice: 'Sign in to see your profile.',
  app: ACCOUNT_APP_LABELS,
});
