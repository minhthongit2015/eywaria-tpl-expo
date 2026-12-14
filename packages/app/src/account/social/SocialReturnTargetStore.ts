/** Where a person was headed when they left for a provider, kept across the leave. */
export interface SocialReturnTargetStore {
  keep(path: string | undefined): void;
  take(): string | undefined;
}
