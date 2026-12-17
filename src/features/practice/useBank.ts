'use client';

import { useLocale } from 'next-intl';
import { useCallback } from 'react';
import type { Locale } from '@/i18n/routing';
import { toSlug } from '@/lib/ids';
import { localize, type Question, type RawQuestion } from '@/lib/questions';
import { useLoad } from '@/lib/useLoad';

/** One file per module, so a test downloads only the modules it asks about. Checked by `content.test.ts`. */
async function loadModule(moduleId: string, locale: Locale): Promise<Question[]> {
  const file = await import(`@content/questions/practice/${toSlug(moduleId)}.json`);
  return (file.default as RawQuestion[]).map((question) => localize(question, locale));
}

/** Practice questions of these modules, or null while they are loading. */
export function useBank(moduleIds: readonly string[]) {
  const locale = useLocale();
  const key = moduleIds.join();
  const load = useCallback(
    async () => (await Promise.all(key.split(',').filter(Boolean).map((id) => loadModule(id, locale)))).flat(),
    [key, locale],
  );
  const { data: questions, failed, reload: retry } = useLoad(load);
  return { questions, failed, retry };
}
