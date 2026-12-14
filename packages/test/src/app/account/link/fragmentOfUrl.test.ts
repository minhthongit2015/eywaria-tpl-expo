/// <reference types="jest" />
import { fragmentOfUrl } from '@eywaria-tpl-expo/app/account/link/fragmentOfUrl';

describe('fragmentOfUrl', () => {
  it('returns the part after the first #, # included', () => {
    expect(fragmentOfUrl('https://app.example/account/reset-password#token=abc')).toBe(
      '#token=abc',
    );
  });

  it('keeps a second # inside the fragment', () => {
    expect(fragmentOfUrl('app://x#a#b')).toBe('#a#b');
  });

  it('is empty for a link with no fragment, for none, and for an empty link', () => {
    expect(fragmentOfUrl('https://app.example/account/profile?x=1')).toBe('');
    expect(fragmentOfUrl(null)).toBe('');
    expect(fragmentOfUrl(undefined)).toBe('');
    expect(fragmentOfUrl('')).toBe('');
  });
});
