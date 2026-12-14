import { NAMESPACE } from './NAMESPACE';

/** The scope a controller keeps an account's saved sign-in under. */
export const scopeOf = (slot: string): string => `${NAMESPACE}.${slot}`;
