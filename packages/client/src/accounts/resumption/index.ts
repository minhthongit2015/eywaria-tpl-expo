/**
 * Staying signed in across a relaunch: one saved sign-in per account slot.
 *
 * | Path                                  | Owns                                                           |
 * | ------------------------------------- | -------------------------------------------------------------- |
 * | `NativeSessionResumption`             | What the app gives: the secure store, the client id and kind   |
 * | `NativeAccountSessionResumption`      | What the controller asks of it, a slot at a time               |
 * | `NativeAccountSessionResumptionOptions` | What its factory needs                                       |
 * | `createNativeAccountSessionResumption`  | The resume, issue and device-id rules                        |
 */
export type { NativeAccountSessionResumption } from './NativeAccountSessionResumption';
export type { NativeAccountSessionResumptionOptions } from './NativeAccountSessionResumptionOptions';
export type { NativeSessionResumption } from './NativeSessionResumption';
export { createNativeAccountSessionResumption } from './createNativeAccountSessionResumption';
