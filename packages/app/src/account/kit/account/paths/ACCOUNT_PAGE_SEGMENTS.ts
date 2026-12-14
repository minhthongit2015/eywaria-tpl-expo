import type { AccountPageId } from './AccountPageId';

/**
 * The last path segment of each page. The three mail links (`verify-email`, `reset-password`,
 * `confirm-email-change`) and the social callback are named by the server and the providers, so these
 * are not the host's to rename.
 */
export const ACCOUNT_PAGE_SEGMENTS: Readonly<Record<AccountPageId, string>> = Object.freeze({
  'sign-in': 'sign-in',
  register: 'register',
  'forgot-password': 'forgot-password',
  'reset-password': 'reset-password',
  'verify-email': 'verify-email',
  'confirm-email-change': 'confirm-email-change',
  profile: 'profile',
  'social-callback': 'social-callback',
});
