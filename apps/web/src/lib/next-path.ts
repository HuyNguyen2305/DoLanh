const here = 'http://this-site.invalid';

/** Returns a page of this site to go to after sign-in. Anything that leads elsewhere becomes the home page. */
export function safeNextPath(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/';
  // Browsers read "//x", "/\x" and similar as another site, so let the URL parser decide.
  const url = URL.parse(value, here);
  if (!url || url.origin !== here || url.pathname.startsWith('//')) return '/';
  return url.pathname + url.search + url.hash;
}

export const signInPath = (next: string) => `/dang-nhap?tiep=${encodeURIComponent(next)}`;
