/** What is wrong with a typed email address, judged by shape only (the server decides the rest). */
export type EmailProblem = "empty" | "shape";

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** An address is `something@something.something`, with no spaces. The value is expected trimmed. */
export function emailProblemOf(email: string): EmailProblem | undefined {
  if (email.length === 0) return "empty";
  return EMAIL_SHAPE.test(email) ? undefined : "shape";
}
