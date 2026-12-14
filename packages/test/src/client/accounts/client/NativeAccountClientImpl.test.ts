/// <reference types="jest" />
import { ClientAuthenticationStatus } from '@eywaria/authentication-rpc';
import { EywariaClientEventType } from '@eywaria/eywaria-client';
import { NativeAccountClientImpl } from '@eywaria-tpl-expo/client';
import { anonymous, authenticated, createFakeEventClient } from '../fixtures';

const AUTH = EywariaClientEventType.AUTHENTICATION_STATE_CHANGED;
const CONNECTION = EywariaClientEventType.CONNECTION_STATE_CHANGED;

/** One account's client as an external store: what each event of the base client does to the snapshot, and when a listener is told. */
describe('NativeAccountClientImpl', () => {
  function open() {
    const fake = createFakeEventClient();
    const account = new NativeAccountClientImpl(fake.client);
    const listener = jest.fn();
    account.subscribe(listener);
    return { fake, account, listener };
  }

  it('exposes the base client it wraps', () => {
    const fake = createFakeEventClient();
    expect(new NativeAccountClientImpl(fake.client).client).toBe(fake.client);
  });

  it('starts with no session and nothing known, whatever the base client says', () => {
    const fake = createFakeEventClient();
    expect(new NativeAccountClientImpl(fake.client).snapshot()).toEqual({
      session: null,
      sessionKnown: false,
      connectionLost: false,
      clientError: false,
    });
  });

  it('reads a session the base client already holds, without marking it known', () => {
    const fake = createFakeEventClient();
    fake.setState(authenticated('ann'));
    const snapshot = new NativeAccountClientImpl(fake.client).snapshot();
    expect(snapshot.session?.subject.id).toBe('ann');
    expect(snapshot.sessionKnown).toBe(false);
  });

  describe('authentication state', () => {
    it('shows the session of an authenticated state and marks the answer known', () => {
      const { fake, account, listener } = open();
      fake.emit(AUTH, { state: authenticated('ann') });
      expect(account.snapshot().session?.subject.id).toBe('ann');
      expect(account.snapshot().sessionKnown).toBe(true);
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('keeps a session while it is refreshed or asked to step up', () => {
      for (const status of [
        ClientAuthenticationStatus.REFRESHING,
        ClientAuthenticationStatus.STEP_UP_REQUIRED,
      ]) {
        const { fake, account } = open();
        fake.emit(AUTH, { state: authenticated('ann', status) });
        expect(account.snapshot().session?.subject.id).toBe('ann');
      }
    });

    it('shows no session once the state is anonymous, and keeps the answer known', () => {
      const { fake, account } = open();
      fake.emit(AUTH, { state: authenticated('ann') });
      fake.emit(AUTH, { state: anonymous });
      expect(account.snapshot().session).toBeNull();
      expect(account.snapshot().sessionKnown).toBe(true);
    });

    it('latches sessionKnown on the first answer, an anonymous one included', () => {
      const { fake, account } = open();
      fake.emit(AUTH, { state: anonymous });
      expect(account.snapshot()).toEqual({
        session: null,
        sessionKnown: true,
        connectionLost: false,
        clientError: false,
      });
    });

    it('clears a failure the server has now answered past', () => {
      const { fake, account } = open();
      fake.emit(CONNECTION, { connected: false, error: new Error('down') });
      expect(account.snapshot().clientError).toBe(true);
      fake.emit(AUTH, { state: anonymous });
      expect(account.snapshot().clientError).toBe(false);
    });
  });

  describe('connection state', () => {
    it('is connection lost when it closed with an error', () => {
      const { fake, account } = open();
      fake.emit(CONNECTION, { connected: false, error: new Error('down') });
      expect(account.snapshot()).toMatchObject({ connectionLost: true, clientError: true });
    });

    it('is not lost when it closed with no error: that is the client being disposed', () => {
      const { fake, account, listener } = open();
      fake.emit(CONNECTION, { connected: false });
      expect(account.snapshot()).toMatchObject({ connectionLost: false, clientError: false });
      expect(listener).not.toHaveBeenCalled();
    });

    it('is no longer lost when it connects again', () => {
      const { fake, account } = open();
      fake.emit(CONNECTION, { connected: false, error: new Error('down') });
      fake.emit(CONNECTION, { connected: true });
      expect(account.snapshot()).toMatchObject({ connectionLost: false, clientError: false });
    });

    it('keeps the session the client had when the connection is lost', () => {
      const { fake, account } = open();
      fake.emit(AUTH, { state: authenticated('ann') });
      fake.emit(CONNECTION, { connected: false, error: new Error('down') });
      expect(account.snapshot().session?.subject.id).toBe('ann');
    });
  });

  describe('publishing', () => {
    it('hands out a new frozen snapshot only when a field changed', () => {
      const { fake, account, listener } = open();
      fake.emit(AUTH, { state: anonymous });
      const first = account.snapshot();
      expect(Object.isFrozen(first)).toBe(true);
      fake.emit(AUTH, { state: anonymous });
      fake.emit(CONNECTION, { connected: true });
      expect(account.snapshot()).toBe(first);
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('tells every subscriber, and not one that unsubscribed', () => {
      const { fake, account, listener } = open();
      const other = jest.fn();
      const unsubscribe = account.subscribe(other);
      unsubscribe();
      fake.emit(AUTH, { state: anonymous });
      expect(listener).toHaveBeenCalledTimes(1);
      expect(other).not.toHaveBeenCalled();
    });

    it('answers the same snapshot object between two changes', () => {
      const { account } = open();
      expect(account.snapshot()).toBe(account.snapshot());
    });
  });

  describe('checkSession', () => {
    it('asks the client to refresh its authentication state and clears an earlier failure', async () => {
      const { fake, account } = open();
      fake.emit(CONNECTION, { connected: false, error: new Error('down') });
      await account.checkSession();
      expect(fake.refreshAuthenticationState).toHaveBeenCalledTimes(1);
      expect(account.snapshot().clientError).toBe(false);
    });

    it('marks a client error, and does not reject, when the check fails', async () => {
      const { fake, account, listener } = open();
      fake.refreshAuthenticationState.mockImplementation(async () => {
        throw new Error('no answer');
      });
      await expect(account.checkSession()).resolves.toBeUndefined();
      expect(account.snapshot().clientError).toBe(true);
      expect(account.snapshot().sessionKnown).toBe(false);
      expect(listener).toHaveBeenCalledTimes(1);
    });
  });

  describe('detach', () => {
    it('stops listening to the base client and tells no one afterwards', () => {
      const { fake, account, listener } = open();
      expect(fake.listenerCount(AUTH)).toBe(1);
      expect(fake.listenerCount(CONNECTION)).toBe(1);
      account.detach();
      expect(fake.listenerCount(AUTH)).toBe(0);
      expect(fake.listenerCount(CONNECTION)).toBe(0);
      fake.emit(AUTH, { state: authenticated('ann') });
      expect(listener).not.toHaveBeenCalled();
      expect(account.snapshot().session).toBeNull();
    });

    it('is idempotent', () => {
      const { account } = open();
      account.detach();
      expect(() => account.detach()).not.toThrow();
    });
  });
});
