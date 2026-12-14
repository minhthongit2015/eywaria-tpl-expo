import type { AuthenticationClientKind } from '@eywaria/authentication-core';
import type { SessionResumptionStore } from '@eywaria/eywaria-client';

export interface NativeAccountSessionResumptionOptions {
  readonly store: SessionResumptionStore;
  readonly clientId: string;
  readonly clientKind?: AuthenticationClientKind;
  /** Scopes are `<storageNamespace>.<slot>`: one entry per account, so accounts never share a credential. */
  readonly storageNamespace: string;
  /** Called after `pending` changed for some slot, so a reader of it can read again. */
  readonly onPendingChanged: () => void;
}
