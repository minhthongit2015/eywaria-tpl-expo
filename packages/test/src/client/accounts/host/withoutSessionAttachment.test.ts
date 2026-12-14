/// <reference types="jest" />
import { withoutSessionAttachment } from '@eywaria-tpl-expo/client';

/** A device has no cookie jar, so the browser's session attachment is the one option it must not carry. */
describe('withoutSessionAttachment', () => {
  it('drops the session attachment and keeps every other option as it was', () => {
    const settings = { websocket: { serverUrl: 'ws://localhost:4000/ws?account=one' } };
    const options = {
      settings,
      sessionAttachment: { attach: jest.fn() },
      definitionRegistrationMode: 'deferred',
    };
    const stripped = withoutSessionAttachment(options as never) as Record<string, unknown>;
    expect('sessionAttachment' in stripped).toBe(false);
    expect(stripped.settings).toBe(settings);
    expect(stripped.definitionRegistrationMode).toBe('deferred');
  });

  it('leaves the options it was given untouched', () => {
    const options = { settings: {}, sessionAttachment: {} };
    withoutSessionAttachment(options as never);
    expect('sessionAttachment' in options).toBe(true);
  });
});
