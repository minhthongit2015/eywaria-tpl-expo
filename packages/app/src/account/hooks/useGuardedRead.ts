import { useCallback, useEffect, useRef, useState } from 'react';
import type { GuardedRead } from './GuardedRead';
import type { GuardedReadOptions } from './GuardedReadOptions';

interface Held<Value, Failed extends string> {
  readonly phase: 'checking' | 'ready' | Failed;
  readonly value: Value | undefined;
}

/**
 * One read the screen needs before it can draw its form (is registration open, is the mailed link good): asked
 * once when what it needs is known, answered as a phase, and askable again. Several asks in a row answer as the
 * last one, so a slow answer to an earlier ask never overwrites a later one.
 */
export function useGuardedRead<Value, Failed extends string>(
  options: GuardedReadOptions<Value, Failed>,
): GuardedRead<Value, Failed> {
  const [held, setHeld] = useState<Held<Value, Failed>>({ phase: 'checking', value: undefined });
  const latest = useRef(0);
  const current = useRef(options);
  current.current = options;

  const ask = useCallback((): void => {
    const { read, missing, onFailure } = current.current;
    latest.current += 1;
    const mine = latest.current;
    if (read === undefined) {
      setHeld({ phase: missing, value: undefined });
      return;
    }
    setHeld({ phase: 'checking', value: undefined });
    read().then(
      (value) => {
        if (mine === latest.current) setHeld({ phase: 'ready', value });
      },
      (error: unknown) => {
        if (mine === latest.current) setHeld({ phase: onFailure(error), value: undefined });
      },
    );
  }, []);

  useEffect(() => {
    if (options.ready) ask();
    return () => {
      latest.current += 1;
    };
  }, [options.ready, ask]);

  return { phase: held.phase, value: held.value, retry: ask };
}
