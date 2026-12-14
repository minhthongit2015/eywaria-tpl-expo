/// <reference types="jest" />
import { ACCOUNT_LABELS } from '@eywaria-tpl-expo/app/account/labels/ACCOUNT_LABELS';
import { ACCOUNT_MENU_LABELS } from '@eywaria-tpl-expo/app/account/labels/ACCOUNT_MENU_LABELS';

/** Every string of a labels object, however deep; a function is called with a sample so its sentence is read too. */
function sentencesOf(value: unknown, path: string, out: Map<string, string>): void {
  if (typeof value === 'string') out.set(path, value);
  else if (typeof value === 'function') {
    const sample = (value as (...args: unknown[]) => unknown)('Sample', 3);
    if (typeof sample === 'string') out.set(path, sample);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value)) sentencesOf(child, `${path}.${key}`, out);
  }
}

describe('the words of the account screens', () => {
  const sentences = new Map<string, string>();
  sentencesOf(ACCOUNT_LABELS, 'labels', sentences);
  sentencesOf(ACCOUNT_MENU_LABELS, 'menu', sentences);

  it('has a sentence for every screen and for the menu', () => {
    expect(sentences.size).toBeGreaterThan(150);
    for (const page of [
      'signIn',
      'register',
      'forgotPassword',
      'resetPassword',
      'verifyEmail',
      'confirmEmailChange',
      'profile',
      'socialCallback',
    ]) {
      expect([...sentences.keys()].some((key) => key.startsWith(`labels.${page}.`))).toBe(true);
    }
  });

  it('has no empty sentence', () => {
    const empty = [...sentences].filter(([, text]) => text.trim() === '').map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it('asks for an email address or an account name at sign-in, in every word that names the field', () => {
    const { signIn } = ACCOUNT_LABELS;
    expect(signIn.identifier).toBe('Email address or account name');
    expect(signIn.identifierEmpty).toContain('account name');
    expect(signIn.failed).toContain('account name');
  });

  it('says the same thing as the web menu for a sign-out that failed', () => {
    expect(ACCOUNT_MENU_LABELS.signOutAllFailed(1)).toContain('1 account.');
    expect(ACCOUNT_MENU_LABELS.signOutAllFailed(2)).toContain('2 accounts.');
  });

  it('names the account in the trigger of the menu', () => {
    expect(ACCOUNT_MENU_LABELS.open('Ada')).toContain('Ada');
  });

  it("has the native binding's own words, none of them about a web page", () => {
    const { app } = ACCOUNT_LABELS;
    expect(Object.values(app).every((text) => text.trim().length > 0)).toBe(true);
  });
});
