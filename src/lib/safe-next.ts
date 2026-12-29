/**
 * Return path to use after signing in: a path on this site, or null. The value comes from the URL, so it is resolved
 * the way a browser would ("/\\evil.com" and "/<tab>/evil.com" both leave the site) instead of only checking its start.
 */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/")) return null;
  try {
    const base = "http://same-site.invalid";
    const url = new URL(next, base);
    // A path such as "/.//evil.com" resolves to "//evil.com", which would leave the site when used on its own.
    return url.origin === base && !url.pathname.startsWith("//") ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}
