import { materializeAPI } from '@eywaria/eywaria-core/communication/api';
import { mobileCoreAPI, type MobileCoreAPI } from '@eywaria-tpl-expo/core';

/**
 * The contract this app exposes to the Eywaria ecosystem through `eywarian.api`.
 *
 * Core-owned capabilities live on the short `core` branch and are the *same*
 * instance the screens read through — the proxy wraps it rather than
 * reimplementing it, so a remotely written preference is the one the next
 * screen mount shows.
 */
export interface MobileEywarianAPI {
  core: MobileCoreAPI;
}

/*
  materializeAPI, not APIProxy.wrap: this definition is registered across LiteRPC, whose walk reads
  a value's own enumerable properties only. A class instance keeps
  its methods on a prototype, so `APIProxy.wrap` publishes an api that arrives empty — it registers,
  resolves, and offers nothing, with nothing reporting it. See `eywaria/technical-docs/architecture/
  live-objects-over-literpc.md`.
*/
export const mobileEywarianAPI = materializeAPI<MobileEywarianAPI>({
  core: mobileCoreAPI,
});
