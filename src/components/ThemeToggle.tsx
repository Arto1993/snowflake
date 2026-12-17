'use client';

import { useTranslations } from 'next-intl';
import { MoonIcon, SunIcon } from './icons';
import { useTheme } from './useTheme';

/** One tap to the other theme. The full choice, with "as on the device", is in the profile. */
export function ThemeToggle() {
  const t = useTranslations('theme');
  const { shown, setTheme } = useTheme();
  const next = shown === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={t(next === 'dark' ? 'toDark' : 'toLight')}
      title={t(next === 'dark' ? 'toDark' : 'toLight')}
      className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-tint hover:text-ink active:bg-tint"
    >
      {/* Before hydration the theme is unknown: an empty button keeps the layout steady. */}
      {shown === 'dark' ? <SunIcon /> : shown === 'light' ? <MoonIcon /> : null}
    </button>
  );
}
