import { createContext } from 'react';
import type { NativeAccountsState } from './NativeAccountsState';

/** The accounts of the device, for everything under `NativeAccountsProvider`. */
export const NativeAccountsContext = createContext<NativeAccountsState | undefined>(undefined);
