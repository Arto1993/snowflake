'use client';

import { useSyncExternalStore } from 'react';
import { applyTheme, readTheme, shownTheme, type Theme } from '@/lib/theme';

function subscribe(onChange: () => void) {
  const media = matchMedia('(prefers-color-scheme: dark)');
  window.addEventListener('themechange', onChange);
  window.addEventListener('storage', onChange);
  media.addEventListener('change', onChange);
  return () => {
    window.removeEventListener('themechange', onChange);
    window.removeEventListener('storage', onChange);
    media.removeEventListener('change', onChange);
  };
}

/** The chosen theme, and the one on screen. Both are null on the server, which can't know them. */
export function useTheme() {
  const theme = useSyncExternalStore<Theme | null>(subscribe, readTheme, () => null);
  const shown = useSyncExternalStore<'light' | 'dark' | null>(
    subscribe,
    () => shownTheme(readTheme()),
    () => null,
  );
  return { theme, shown, setTheme: applyTheme };
}
