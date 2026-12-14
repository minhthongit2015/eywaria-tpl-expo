/** The part of a link after its first `#`, with the `#`; empty when the link has none. */
export function fragmentOfUrl(url: string | null | undefined): string {
  if (!url) return '';
  const at = url.indexOf('#');
  return at < 0 ? '' : url.slice(at);
}
