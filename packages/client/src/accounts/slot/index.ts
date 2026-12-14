/**
 * The account slot a device makes for an added account.
 *
 * | Path                       | Owns                                                     |
 * | -------------------------- | -------------------------------------------------------- |
 * | `NativeSlotRandomSource`   | What a runtime may offer to make random bytes            |
 * | `newNativeAccountSlot`     | A valid, unused slot from whichever source exists        |
 */
export type { NativeSlotRandomSource } from './NativeSlotRandomSource';
export { newNativeAccountSlot } from './newNativeAccountSlot';
