import { ACCOUNT_PASSWORD_MAX_LENGTH } from "./ACCOUNT_PASSWORD_MAX_LENGTH";
import { ACCOUNT_PASSWORD_MIN_LENGTH } from "./ACCOUNT_PASSWORD_MIN_LENGTH";
import type { PasswordHintLabels } from "./PasswordHintLabels";

export const PASSWORD_HINT_LABELS: PasswordHintLabels = {
  meterLabel: "Password length",
  empty: `Use ${ACCOUNT_PASSWORD_MIN_LENGTH} to ${ACCOUNT_PASSWORD_MAX_LENGTH} characters.`,
  short: (count, needed) =>
    `${count} of ${ACCOUNT_PASSWORD_MIN_LENGTH} characters. Add ${needed} more.`,
  ok: (count) => `${count} characters. That is long enough.`,
  long: (max) => `Too long. Use ${max} characters at most.`,
  announceOk: "Long enough.",
  announceShort: "Too short.",
  announceLong: "Too long.",
};
