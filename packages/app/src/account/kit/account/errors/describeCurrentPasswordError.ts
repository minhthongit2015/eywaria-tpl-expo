import type { AccountErrorLabels } from './AccountErrorLabels';
import { describeAccountError } from './describeAccountError';
import { failureCodeOf } from './failureCodeOf';

/**
 * `describeAccountError` for a call that asks for the current password (change the password, change the
 * address, link an account): a refusal as `AUTHENTICATION_FAILED` is the profile's `currentPasswordRefused`,
 * not the sign-in's "email, account name or password". Everything else is described as usual.
 */
export function describeCurrentPasswordError(
  labels: AccountErrorLabels,
): (error: unknown) => string {
  const describe = describeAccountError(labels);
  return (error) =>
    failureCodeOf(error) === 'AUTHENTICATION_FAILED'
      ? labels.currentPasswordRefused
      : describe(error);
}
