import type { NativeSessionResumption } from '@eywaria-tpl-expo/client';
import type { FakeClientHost } from './FakeClientHost';
import type { MemoryKeyValueStore } from './MemoryKeyValueStore';

export interface MountAccountsOptions {
  readonly host?: FakeClientHost;
  readonly store?: MemoryKeyValueStore;
  readonly sessionResumption?: NativeSessionResumption;
}
