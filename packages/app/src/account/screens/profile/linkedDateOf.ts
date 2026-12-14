/** The day a service was linked, in the person's own format; `undefined` for a time that is no date. */
export function linkedDateOf(linkedAt: number): string | undefined {
  const date = new Date(linkedAt);
  if (Number.isNaN(date.getTime())) return undefined;
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
  } catch {
    return date.toDateString();
  }
}
