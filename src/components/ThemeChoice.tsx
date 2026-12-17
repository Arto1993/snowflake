'use client';

import { useTranslations } from 'next-intl';
import { THEMES } from '@/lib/theme';
import { useTheme } from './useTheme';

/** A segmented control: automatic (as on the device), light or dark. */
export function ThemeChoice() {
  const t = useTranslations('theme');
  const { theme, setTheme } = useTheme();
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">{t('title')}</legend>
      <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-bg p-1">
        {THEMES.map((item) => (
          <label
            key={item}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-md px-2 text-center text-sm text-muted has-checked:bg-surface has-checked:font-medium has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name="theme"
              value={item}
              checked={theme === item}
              onChange={() => setTheme(item)}
              className="sr-only"
            />
            {t(item)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
