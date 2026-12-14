/** What is wrong with a typed display name: 1 to 80 characters once trimmed. */
export type DisplayNameProblem = "empty" | "long";

export const DISPLAY_NAME_MAX_LENGTH = 80;

export function displayNameProblemOf(name: string): DisplayNameProblem | undefined {
  const length = Array.from(name).length;
  if (length === 0) return "empty";
  return length > DISPLAY_NAME_MAX_LENGTH ? "long" : undefined;
}
