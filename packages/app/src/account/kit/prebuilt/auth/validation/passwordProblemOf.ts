import { ACCOUNT_PASSWORD_MAX_LENGTH } from "../password/ACCOUNT_PASSWORD_MAX_LENGTH";
import { ACCOUNT_PASSWORD_MIN_LENGTH } from "../password/ACCOUNT_PASSWORD_MIN_LENGTH";

/** What is wrong with a password being chosen: under 12 or over 256 characters. */
export type PasswordProblem = "empty" | "short" | "long";

export function passwordProblemOf(password: string): PasswordProblem | undefined {
  const length = Array.from(password).length;
  if (length === 0) return "empty";
  if (length < ACCOUNT_PASSWORD_MIN_LENGTH) return "short";
  return length > ACCOUNT_PASSWORD_MAX_LENGTH ? "long" : undefined;
}
