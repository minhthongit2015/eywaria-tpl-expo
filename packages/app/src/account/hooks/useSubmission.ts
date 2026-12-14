import { useCallback, useRef, useState } from 'react';
import type { Submission } from './Submission';

/**
 * The submit of a form: one try at a time (a second press while one runs does nothing, so a slow server is
 * never asked twice), with the failure kept as a sentence for the form to show.
 */
export function useSubmission(describeError: (error: unknown) => string): Submission {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | undefined>(undefined);
  const running = useRef(false);
  const describe = useRef(describeError);
  describe.current = describeError;

  const run = useCallback(async (work: () => Promise<void>): Promise<boolean> => {
    if (running.current) return false;
    running.current = true;
    setFailure(undefined);
    setBusy(true);
    try {
      await work();
      return true;
    } catch (error) {
      setFailure(describe.current(error));
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  const clearFailure = useCallback(() => setFailure(undefined), []);
  return { busy, failure, run, clearFailure };
}
