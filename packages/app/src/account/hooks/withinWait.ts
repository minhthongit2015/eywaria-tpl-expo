import { profileWaitExpiredError } from './profileWaitExpiredError';

/** `work`, or a timeout failure once `waitMs` has passed: a screen never waits for a server that does not answer. */
export function withinWait<T>(work: Promise<T>, waitMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(profileWaitExpiredError()), waitMs);
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
