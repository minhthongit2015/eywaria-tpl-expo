/// <reference types="jest" />
import { isAppPath } from '@eywaria-tpl-expo/app/account/paths/isAppPath';

describe('isAppPath', () => {
  it.each(['/', '/about', '/account/profile', '/a/b?c=d', '/a#fragment'])(
    'accepts %s, a path of this app',
    (value) => {
      expect(isAppPath(value)).toBe(true);
    },
  );

  it.each([
    ['an empty value', ''],
    ['a relative path', 'about'],
    ['a protocol-relative address', '//evil.example/path'],
    ['a backslash host', '/\\evil.example'],
    ['an absolute address', 'https://evil.example/'],
    ['a scheme', 'javascript:alert(1)'],
    ['a control character', '/ab\ncd'],
    ['an absurd length', `/${'a'.repeat(3000)}`],
  ])('refuses %s', (_name, value) => {
    expect(isAppPath(value)).toBe(false);
  });

  it.each([undefined, null, 5, {}, ['/a']])('refuses a value that is no string: %p', (value) => {
    expect(isAppPath(value)).toBe(false);
  });
});
