/// <reference types="jest" />
import { ClientAuthenticationStatus } from '@eywaria/authentication-rpc';
import { EywariaClientEventType } from '@eywaria/eywaria-client';
import type { AnyEywariaEntityDefinition } from '@eywaria/eywaria-core';
import { registerDefinitionOnSession } from '@eywaria-tpl-expo/client';
import { anonymous, authenticated, createFakeEventClient, settle } from '../fixtures';

const AUTH = EywariaClientEventType.AUTHENTICATION_STATE_CHANGED;

function definitionOf(activate: jest.Mock = jest.fn()): AnyEywariaEntityDefinition {
  return {
    id: 'example-app',
    handleClientActivate: activate,
  } as unknown as AnyEywariaEntityDefinition;
}

/** The definition is registered on the server once the session is authenticated, and handed its activation once. */
describe('registerDefinitionOnSession', () => {
  it('registers nothing until a session is authenticated', async () => {
    const fake = createFakeEventClient();
    registerDefinitionOnSession(fake.client, definitionOf());
    fake.emit(AUTH, { state: anonymous });
    await settle();
    expect(fake.registerInstance).not.toHaveBeenCalled();
  });

  it('registers once per authenticated event, keyed by session', async () => {
    const fake = createFakeEventClient();
    const definition = definitionOf();
    registerDefinitionOnSession(fake.client, definition);
    fake.emit(AUTH, { state: authenticated('ann') });
    await settle();
    expect(fake.registerInstance).toHaveBeenCalledTimes(1);
    expect(fake.registerInstance).toHaveBeenCalledWith(definition, { keyBySession: true });
    fake.emit(AUTH, { state: authenticated('ann') });
    await settle();
    expect(fake.registerInstance).toHaveBeenCalledTimes(2);
  });

  it('ignores a refreshing or step-up state: only a plain authenticated one registers', async () => {
    const fake = createFakeEventClient();
    registerDefinitionOnSession(fake.client, definitionOf());
    fake.emit(AUTH, { state: authenticated('ann', ClientAuthenticationStatus.REFRESHING) });
    fake.emit(AUTH, { state: authenticated('ann', ClientAuthenticationStatus.STEP_UP_REQUIRED) });
    await settle();
    expect(fake.registerInstance).not.toHaveBeenCalled();
  });

  it('activates the definition once, however many times it registers again', async () => {
    const fake = createFakeEventClient();
    const activate = jest.fn();
    registerDefinitionOnSession(fake.client, definitionOf(activate));
    for (let round = 0; round < 3; round += 1) {
      fake.emit(AUTH, { state: authenticated('ann') });
      await settle();
    }
    expect(fake.registerInstance).toHaveBeenCalledTimes(3);
    expect(activate).toHaveBeenCalledTimes(1);
  });

  it('joins a registration already in flight instead of starting a second one', async () => {
    const fake = createFakeEventClient();
    let finish: () => void = () => undefined;
    fake.registerInstance.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    registerDefinitionOnSession(fake.client, definitionOf());
    fake.emit(AUTH, { state: authenticated('ann') });
    fake.emit(AUTH, { state: authenticated('ann') });
    await settle();
    expect(fake.registerInstance).toHaveBeenCalledTimes(1);
    finish();
    await settle();
    fake.emit(AUTH, { state: authenticated('ann') });
    await settle();
    expect(fake.registerInstance).toHaveBeenCalledTimes(2);
  });

  it('does not report a permission refusal: some accounts may not register', async () => {
    const fake = createFakeEventClient();
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      fake.registerInstance.mockImplementation(async () => {
        throw Object.assign(new Error('no right'), { name: 'PermissionDeniedError' });
      });
      const activate = jest.fn();
      registerDefinitionOnSession(fake.client, definitionOf(activate));
      fake.emit(AUTH, { state: authenticated('ann') });
      await settle();
      expect(error).not.toHaveBeenCalled();
      expect(activate).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it('reports any other failure to the console and tries again on the next authenticated event', async () => {
    const fake = createFakeEventClient();
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      fake.registerInstance.mockImplementationOnce(async () => {
        throw new Error('server down');
      });
      const activate = jest.fn();
      registerDefinitionOnSession(fake.client, definitionOf(activate));
      fake.emit(AUTH, { state: authenticated('ann') });
      await settle();
      expect(error).toHaveBeenCalledTimes(1);
      expect(activate).not.toHaveBeenCalled();
      fake.emit(AUTH, { state: authenticated('ann') });
      await settle();
      expect(activate).toHaveBeenCalledTimes(1);
    } finally {
      error.mockRestore();
    }
  });

  it('stops listening when the returned function is called', async () => {
    const fake = createFakeEventClient();
    const stop = registerDefinitionOnSession(fake.client, definitionOf());
    expect(fake.listenerCount(AUTH)).toBe(1);
    stop();
    expect(fake.listenerCount(AUTH)).toBe(0);
    fake.emit(AUTH, { state: authenticated('ann') });
    await settle();
    expect(fake.registerInstance).not.toHaveBeenCalled();
  });
});
