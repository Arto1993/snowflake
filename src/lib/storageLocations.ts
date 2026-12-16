/** Which stage addresses a storage integration lets through, for lesson 3.3.2. */

export type LocationResult = 'allowed' | 'notAllowed' | 'blocked';

const covers = (location: string, url: string) => location === '*' || url.startsWith(location);

export function checkLocation(url: string, allowed: readonly string[], blocked: readonly string[]): LocationResult {
  if (!allowed.some((location) => covers(location, url))) return 'notAllowed';
  return blocked.some((location) => covers(location, url)) ? 'blocked' : 'allowed';
}
