/// <reference types="jest" />
import { EywariaClientErrorCode } from '@eywaria/eywaria-client-core';
import { withinWait } from '@eywaria-tpl-expo/app/account/hooks/withinWait';

describe('withinWait', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("gives the work's value when it answers in time", async () => {
    await expect(withinWait(Promise.resolve('ok'), 1000)).resolves.toBe('ok');
  });

  it("gives the work's own failure when it fails in time, not a timeout", async () => {
    const failure = new Error('refused');
    await expect(withinWait(Promise.reject(failure), 1000)).rejects.toBe(failure);
  });

  it('fails as a timed-out request once the wait has passed, so the screen reads it as a lost connection', async () => {
    const never = new Promise<string>(() => undefined);
    const waiting = withinWait(never, 1000);
    const settled = waiting.catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(1000);
    const error = (await settled) as Error & { code?: string };
    expect(error.code).toBe(EywariaClientErrorCode.REQUEST_TIMEOUT);
  });

  it('leaves no timer behind when the work answers', async () => {
    await withinWait(Promise.resolve(1), 1000);
    expect(jest.getTimerCount()).toBe(0);
  });
});
