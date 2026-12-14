import type { SocialCallbackErrorCode } from '@eywaria/eywaria-client-core';
import type { AccountAppLabels } from './AccountAppLabels';
import type { AccountErrorLabels } from '../kit/account/errors/AccountErrorLabels';
import type { ConfirmEmailChangePageLabels } from '../kit/prebuilt/auth/confirm-email-change/ConfirmEmailChangePageLabels';
import type { ForgotPasswordPageLabels } from '../kit/prebuilt/auth/forgot-password/ForgotPasswordPageLabels';
import type { ProfilePageLabels } from '../kit/prebuilt/auth/profile/ProfilePageLabels';
import type { RegisterPageLabels } from '../kit/prebuilt/auth/register/RegisterPageLabels';
import type { ResetPasswordPageLabels } from '../kit/prebuilt/auth/reset-password/ResetPasswordPageLabels';
import type { SignInPageLabels } from '../kit/prebuilt/auth/sign-in/SignInPageLabels';
import type { SocialCallbackPageLabels } from '../kit/prebuilt/auth/social-callback/SocialCallbackPageLabels';
import type { VerifyEmailPageLabels } from '../kit/prebuilt/auth/verify-email/VerifyEmailPageLabels';

/** The words of every account screen, and the sentence for every failure. */
export interface ResolvedAccountLabels {
  readonly signIn: SignInPageLabels;
  readonly profile: ProfilePageLabels;
  readonly socialCallback: SocialCallbackPageLabels;
  readonly register: RegisterPageLabels;
  readonly confirmEmailChange: ConfirmEmailChangePageLabels;
  readonly forgotPassword: ForgotPasswordPageLabels;
  readonly resetPassword: ResetPasswordPageLabels;
  readonly verifyEmail: VerifyEmailPageLabels;
  readonly errors: AccountErrorLabels;
  readonly socialCallbackFailures: Readonly<Record<SocialCallbackErrorCode, string>>;
  /** Said above the sign-in when the profile is asked for with no session. */
  readonly profileSignedOutNotice: string;
  /** What this binding adds to the shared words: the screens the web kit draws from its own chrome. */
  readonly app: AccountAppLabels;
}
