import { ACCOUNT_PASSWORD_MAX_LENGTH } from "./ACCOUNT_PASSWORD_MAX_LENGTH";
import { ACCOUNT_PASSWORD_MIN_LENGTH } from "./ACCOUNT_PASSWORD_MIN_LENGTH";
import type { PasswordLengthState } from "./PasswordLengthState";

/** Classifies a password by its length in characters (code points, as the server counts them). */
export function passwordLengthStateOf(password: string): PasswordLengthState {
  const length = Array.from(password).length;
  if (length === 0) return "empty";
  if (length < ACCOUNT_PASSWORD_MIN_LENGTH) return "short";
  if (length > ACCOUNT_PASSWORD_MAX_LENGTH) return "long";
  return "ok";
}
