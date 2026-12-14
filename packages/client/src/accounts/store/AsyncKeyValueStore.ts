/**
 * The three calls the accounts model needs of a key-value store that answers asynchronously.
 *
 * Declared here, not imported, so this package depends on no storage library: `@react-native-async-storage/async-storage`
 * satisfies it structurally (its default export is passed as is), and so does any other store with these
 * signatures, such as an in-memory one in a test.
 */
export interface AsyncKeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}
