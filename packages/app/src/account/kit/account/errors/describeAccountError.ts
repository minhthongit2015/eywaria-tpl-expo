import type { AccountErrorLabels } from './AccountErrorLabels';
import { knownAccountErrorOf } from './knownAccountErrorOf';

/**
 * A failure of an account call as the sentence the page shows: `describeAccountError(labels)(error)`.
 *
 * The code the server refused with picks the sentence; a failure to reach the server has its own; anything
 * else gets the fallback. The thrown message is never shown: it is the server's wording, may carry a
 * detail the page must not repeat, and is not in the host's language.
 */
export function describeAccountError(labels: AccountErrorLabels): (error: unknown) => string {
  const known = knownAccountErrorOf(labels);
  return (error) => known(error) ?? labels.fallback;
}
