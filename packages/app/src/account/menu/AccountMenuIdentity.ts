/** One remembered account, as the menu lists it. */
export interface AccountMenuIdentity {
  readonly slot: string;
  readonly label: string;
  /** What is worth saying about it next to its name: the default account, a session that ended. */
  readonly detail?: string;
  readonly active: boolean;
}
