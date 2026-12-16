import { LanguageChoice } from '@/components/LanguageChoice';
import { LOCALE_STORAGE_KEY, routing } from '@/i18n/routing';
import { SITE_NAME } from '@/lib/site';

// A static site has no server to pick the language, so the browser does it: the last choice wins,
// then the browser's own languages, then Armenian. Without JavaScript the links below still work.
const redirect = `(function () {
  var all = ${JSON.stringify(routing.locales)}, saved = null;
  try { saved = localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)}); } catch (e) {}
  var wanted = [saved].concat(navigator.languages || []).map(function (l) { return (l || '').slice(0, 2); });
  var match = wanted.filter(function (l) { return all.indexOf(l) > -1; })[0];
  location.replace('/' + (match || ${JSON.stringify(routing.defaultLocale)}) + '/');
})();`;

export default function RootPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-6">
      <script dangerouslySetInnerHTML={{ __html: redirect }} />
      <h1 className="text-3xl font-semibold">{SITE_NAME}</h1>
      <LanguageChoice />
    </main>
  );
}
