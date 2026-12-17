export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = 'theme';

/** The browser bar takes the colour of the top bar, like a native app. Kept in step with globals.css. */
export const BAR_COLOR = { light: '#ffffff', dark: '#132327' } as const;

/**
 * Runs before the page is painted, so a chosen theme never flashes the other one first.
 * "system" leaves `data-theme` out, and globals.css follows the device.
 */
export const themeScript = `(function () {
  try {
    var theme = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  } catch (e) {}
})();`;

export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system';
  }
}

/** What is on screen now: the chosen theme, or the device's when the choice is "system". */
export function shownTheme(theme: Theme): 'light' | 'dark' {
  if (theme !== 'system') return theme;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme) {
  try {
    if (theme === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
  colorBrowserBar(theme);
  window.dispatchEvent(new Event('themechange'));
}

/** The two theme-color tags follow the device; a fixed choice overrides both. */
export function colorBrowserBar(theme: Theme) {
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    const media = meta.media.includes('dark') ? 'dark' : 'light';
    meta.content = BAR_COLOR[theme === 'system' ? media : theme];
  }
}
