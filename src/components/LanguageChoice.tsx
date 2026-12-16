import { localeNames, routing } from '@/i18n/routing';

/** Plain links to every language, for pages that have no language of their own. */
export function LanguageChoice() {
  return (
    <ul className="flex flex-wrap gap-3">
      {routing.locales.map((locale) => (
        <li key={locale}>
          <a href={`/${locale}/`} lang={locale} className="btn-quiet">
            {localeNames[locale]}
          </a>
        </li>
      ))}
    </ul>
  );
}
