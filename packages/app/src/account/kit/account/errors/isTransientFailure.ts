import { CONNECTION_FAILURE_CODES } from './connectionFailureCodes';
import { failureCodeOf } from './failureCodeOf';

/**
 * Whether a failure says "not now" rather than "no": the server could not be reached, or a limit was hit
 * (`RATE_LIMITED` and every `*_TOO_MANY_ATTEMPTS`). A link page offers to try again for these and shows
 * its "link not valid" state for anything else.
 */
export function isTransientFailure(error: unknown): boolean {
  const code = failureCodeOf(error);
  if (code === undefined) return false;
  return (
    CONNECTION_FAILURE_CODES.has(code) ||
    code === 'RATE_LIMITED' ||
    code.endsWith('_TOO_MANY_ATTEMPTS')
  );
}
