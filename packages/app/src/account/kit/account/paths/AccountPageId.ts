/** The pages the account binding owns, under the host's base path (`/account` by default). */
export type AccountPageId =
  | 'sign-in'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'confirm-email-change'
  | 'profile'
  | 'social-callback';
