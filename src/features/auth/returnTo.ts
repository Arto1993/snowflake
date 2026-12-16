const KEY = 'returnTo';

/** Remembers the current page before sending a visitor to sign in. */
export function rememberPage(pathname: string) {
  sessionStorage.setItem(KEY, pathname);
}

/** The page to open after sign-in. Used once, then forgotten. */
export function takeReturnPage(): string {
  const page = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  return page ?? '/dashboard';
}
