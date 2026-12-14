/// <reference types="jest" />
import { PREFERRED_NAME_KEY } from '@eywaria-tpl-expo/core';

describe('PREFERRED_NAME_KEY', () => {
  it('is the one key the screen and the core service both use', () => {
    // A literal in two places is how the Eywaria server and the UI end up
    // reading different values out of the same store.
    expect(PREFERRED_NAME_KEY).toBe('preferences.name');
  });
});
