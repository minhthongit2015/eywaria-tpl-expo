import { SIGN_IN_PAGE_LABELS } from '../kit/prebuilt/auth/sign-in/SIGN_IN_PAGE_LABELS';
import type { SignInPageLabels } from '../kit/prebuilt/auth/sign-in/SignInPageLabels';

/**
 * The sign-in screen's words. The shared page asks for an email address; this screen also takes an account
 * name (a handle with no `@` goes to the server as the account name it always was), so the field, its prompt
 * and the refusal say so, and say the same words: a person who has only an account name is not told the field
 * wants an email address. Same words as the web kit's `ACCOUNT_SIGN_IN_LABELS`.
 */
export const ACCOUNT_SIGN_IN_LABELS: SignInPageLabels = Object.freeze({
  ...SIGN_IN_PAGE_LABELS,
  subtitle: 'Use your email address or account name, and your password.',
  identifier: 'Email address or account name',
  identifierEmpty: 'Enter your email address or account name.',
  failed: 'We could not sign you in. Check your email address or account name, and your password.',
});
