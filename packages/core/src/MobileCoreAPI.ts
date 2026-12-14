/** What the app reports about itself when the Eywaria server asks. */
export interface MobileStatusSnapshot {
  startedAt: string;
  uptimeSeconds: number;
  preferredName: string | null;
}

/**
 * Every renderer-independent capability this app owns, as one contract.
 *
 * The Expo screens reach product behaviour only through the exported instance
 * of this interface, and the Eywarian API exposes that same instance under its
 * `core` branch — so a remotely written preference and a tapped one land in the
 * same on-device store.
 */
export interface MobileCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  getPreferredName(): Promise<string | null>;
  setPreferredName(name: string): Promise<void>;
  /** @eywariaEffect read */
  getStatus(): MobileStatusSnapshot;
}
