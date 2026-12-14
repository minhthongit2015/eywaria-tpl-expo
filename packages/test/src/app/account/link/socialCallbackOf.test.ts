/// <reference types="jest" />
import { SOCIAL_CALLBACK_FAILURES } from '@eywaria-tpl-expo/app/account/kit/prebuilt/auth/social-callback/SOCIAL_CALLBACK_FAILURES';
import { socialCallbackOf } from '@eywaria-tpl-expo/app/account/link/socialCallbackOf';

describe('socialCallbackOf', () => {
  it('reads the ticket a provider returned', () => {
    expect(socialCallbackOf('#ticket=t-1')).toEqual({ ticket: 't-1' });
  });

  it('reads each error a provider can return', () => {
    const codes = Object.keys(SOCIAL_CALLBACK_FAILURES);
    expect(codes.length).toBeGreaterThan(0);
    for (const code of codes) {
      expect(socialCallbackOf(`#error=${code}`)).toEqual({ error: code });
    }
  });

  it('is undefined for a fragment it cannot read, never a thrown error', () => {
    expect(socialCallbackOf('#ticket=%E0%A4%A')).toBeUndefined();
    expect(socialCallbackOf('#error=not-a-code')).toBeUndefined();
    expect(socialCallbackOf('')).toBeUndefined();
  });
});
