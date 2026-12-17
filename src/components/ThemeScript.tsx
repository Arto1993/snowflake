'use client';

import { useLayoutEffect } from 'react';
import { colorBrowserBar, readTheme, themeScript } from '@/lib/theme';

/**
 * Applies the chosen theme before the first paint, and again whenever the page shell is rebuilt,
 * as it is when the language changes: the new <html> comes without `data-theme`.
 */
export function ThemeScript() {
  useLayoutEffect(() => {
    const theme = readTheme();
    if (theme !== 'system') document.documentElement.dataset.theme = theme;
    colorBrowserBar(theme);
  }, []);

  // From the server this runs before paint. React never runs a script it creates in the browser,
  // so there it is marked as plain data, which React accepts without a warning.
  return (
    <script
      suppressHydrationWarning
      type={typeof window === 'undefined' ? undefined : 'text/plain'}
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
}
