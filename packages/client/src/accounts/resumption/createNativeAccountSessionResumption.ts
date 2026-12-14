import { AuthenticationClientKind } from '@eywaria/authentication-core';
import { ClientAuthenticationStatus } from '@eywaria/authentication-rpc';
import {
  forgetSessionResumption,
  issueSessionResumption,
  resolveDeviceId,
  resumeSession,
} from '@eywaria/eywaria-client';
import type { NativeAccountClient } from '../client';
import type { NativeAccountSessionResumption } from './NativeAccountSessionResumption';
import type { NativeAccountSessionResumptionOptions } from './NativeAccountSessionResumptionOptions';

/**
 * The session resumption of one app's accounts, a slot at a time - the framework-neutral logic of the SolidJS provider's
 * `createAccountSessionResumption`, with its signals replaced by `onPendingChanged`.
 *
 * - **Resume**: when a slot's client says its session is signed out, the stored credential (if any) is spent once, for this
 *   signed-out episode. The episode ends when a session appears, so a session that later expires is tried once more, and a
 *   failed attempt is never repeated by a second report of the same answer. A credential the server calls dead is removed by
 *   `resumeSession`, which leaves an ordinary signed-out slot; a network failure or a refusal for too many attempts keeps it
 *   for the next start.
 * - **Issue**: when a session appears that no credential is known to belong to in this launch (a sign-in, not our own
 *   resume), one is requested and stored. The subject is kept beside the credential (`StoredSessionResumption.subjectId`,
 *   not the registry's remembered subject, which lives in another storage and is overwritten by the sign-in before this
 *   runs), so when someone else signs in on a slot that holds another person's credential, `issueSessionResumption` ends that
 *   family on the server and removes it first. A refusal (not a native origin, the feature off) is swallowed and not retried
 *   for that account in this launch.
 * - **Device**: the install's id for a slot (`deviceIdOf`) is settled in the store before the slot's sign-in and named in it;
 *   the issue then asks for a credential bound to the same id, which is the one the server requires. One per slot, because
 *   one person may be signed in under two slots and the server ends the earlier family of a same account, app and device.
 * - **Pending**: true until the resume decision is over, which the session phase reads so the sign-in is not drawn for the
 *   round trips a resume takes.
 */
export function createNativeAccountSessionResumption(
  options: NativeAccountSessionResumptionOptions,
): NativeAccountSessionResumption {
  const { store, clientId, storageNamespace, onPendingChanged } = options;
  const clientKind = options.clientKind ?? AuthenticationClientKind.BROWSER;
  const scopeOf = (slot: string): string => `${storageNamespace}.${slot}`;

  /** Slots whose resume decision is over (an attempt finished, or a session is the one in use). Anything else is pending. */
  const settled = new Set<string>();
  const setSettled = (slot: string, value: boolean): void => {
    if (settled.has(slot) === value) return;
    if (value) settled.add(slot);
    else settled.delete(slot);
    onPendingChanged();
  };

  /** Slots whose resume was started in this signed-out episode (in flight or over). */
  const attempted = new Set<string>();
  /** Slots whose resume is in flight: the session it opens is not a sign-in to issue a credential for. */
  const resuming = new Set<string>();
  /** The subject a slot's stored credential is known, in this launch, to belong to. */
  const credentialOf = new Map<string, string>();
  /** `slot` + subject pairs an issue is in flight or was refused for: not asked again in this launch. A success is remembered by `credentialOf` instead, so a credential removed later can be issued again. */
  const issueTried = new Set<string>();

  const startEpisode = (slot: string): void => {
    attempted.delete(slot);
    setSettled(slot, false);
  };

  const resume = async (slot: string, client: NativeAccountClient): Promise<void> => {
    resuming.add(slot);
    try {
      const state = await resumeSession(client.client, {
        store,
        scope: scopeOf(slot),
        clientId,
        clientKind,
      });
      if (state?.status === ClientAuthenticationStatus.AUTHENTICATED) {
        credentialOf.set(slot, state.session.subject.id);
      } else {
        credentialOf.delete(slot);
      }
    } catch {
      // The credential stays for the next start; this one shows the sign-in.
      credentialOf.delete(slot);
    } finally {
      if (resuming.delete(slot)) {
        if (client.snapshot().session) startEpisode(slot);
        else setSettled(slot, true);
      }
    }
  };

  const issue = async (
    slot: string,
    client: NativeAccountClient,
    subjectId: string,
    tried: string,
  ): Promise<void> => {
    try {
      await issueSessionResumption(client.client, { store, scope: scopeOf(slot), subjectId });
      credentialOf.set(slot, subjectId);
      issueTried.delete(tried);
    } catch {
      // Not offered here, or not kept: the person signs in again next start, as without resumption.
    }
  };

  return {
    pending: (slot) => !settled.has(slot),

    observe: (slot, client, subjectId, sessionKnown) => {
      if (subjectId !== undefined) {
        if (resuming.has(slot)) return;
        startEpisode(slot);
        const tried = `${slot}\n${subjectId}`;
        if (credentialOf.get(slot) === subjectId || issueTried.has(tried)) return;
        issueTried.add(tried);
        void issue(slot, client, subjectId, tried);
        return;
      }
      if (!sessionKnown || attempted.has(slot)) return;
      attempted.add(slot);
      void resume(slot, client);
    },

    deviceIdOf: async (slot) => {
      try {
        return await resolveDeviceId(store, scopeOf(slot));
      } catch {
        return undefined;
      }
    },

    forget: async (slot, client, endServerSide) => {
      try {
        await forgetSessionResumption(client, { store, scope: scopeOf(slot), endServerSide });
      } catch {
        // A store that cannot remove: the credential is dead once the family is, and the account is gone either way.
      }
    },

    release: (slot) => {
      attempted.delete(slot);
      resuming.delete(slot);
      credentialOf.delete(slot);
      for (const tried of [...issueTried]) {
        if (tried.startsWith(`${slot}\n`)) issueTried.delete(tried);
      }
      setSettled(slot, false);
    },
  };
}
