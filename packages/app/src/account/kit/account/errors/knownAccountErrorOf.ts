import { CONNECTION_FAILURE_CODES } from './connectionFailureCodes';
import type { AccountErrorLabels } from './AccountErrorLabels';
import { failureCodeOf } from './failureCodeOf';

/**
 * The sentence a failure has of its own - its code's, or the connection one - and `undefined` when it has
 * none (no code, or a code the page does not know). A page with its own default wording for an unknown
 * failure (the provider return's "could not finish signing you in") uses this and keeps its default.
 */
export function knownAccountErrorOf(
  labels: AccountErrorLabels,
): (error: unknown) => string | undefined {
  return (error) => {
    const code = failureCodeOf(error);
    if (code === undefined) return undefined;
    if (CONNECTION_FAILURE_CODES.has(code)) return labels.connection;
    return (labels.byCode as Readonly<Record<string, string | undefined>>)[code];
  };
}
