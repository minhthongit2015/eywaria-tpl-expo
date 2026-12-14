/// <reference types="jest" />
import { linkedDateOf } from '@eywaria-tpl-expo/app/account/screens/profile/linkedDateOf';

describe('linkedDateOf', () => {
  it('formats a real time as a day', () => {
    expect(linkedDateOf(Date.UTC(2026, 10, 28, 12))).toMatch(/2026/);
  });

  it('is undefined for a time that is no date', () => {
    expect(linkedDateOf(Number.NaN)).toBeUndefined();
    expect(linkedDateOf(Number.MAX_SAFE_INTEGER)).toBeUndefined();
  });
});
