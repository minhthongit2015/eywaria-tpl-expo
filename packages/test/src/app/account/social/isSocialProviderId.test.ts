/// <reference types="jest" />
import { isSocialProviderId } from '@eywaria-tpl-expo/app/account/social/isSocialProviderId';

describe('isSocialProviderId', () => {
  it('knows the providers the screens can name and draw', () => {
    expect(isSocialProviderId('google')).toBe(true);
    expect(isSocialProviderId('facebook')).toBe(true);
  });

  it('does not know any other, nor an inherited property name', () => {
    for (const id of ['github', '', 'Google', 'toString', '__proto__', 'constructor']) {
      expect(isSocialProviderId(id)).toBe(false);
    }
  });
});
