/**
 * Builds a clean shareable URL that preserves GitHub Pages repository subpaths
 * (e.g. https://user.github.io/engineers-hub/) instead of stripping down to origin.
 */
export function buildShareUrl(href: string): string {
  try {
    const u = new URL(href);
    const cleanPath = u.pathname.endsWith('/index.html')
      ? u.pathname.slice(0, -'index.html'.length)
      : u.pathname;
    return `${u.origin}${cleanPath}`;
  } catch {
    return href;
  }
}

/**
 * Checks whether the URL requests skipping onboarding (?autostart=1).
 */
export function shouldAutostart(search: string): boolean {
  try {
    const params = new URLSearchParams(search);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}
