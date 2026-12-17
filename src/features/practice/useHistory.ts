'use client';

import { useCallback } from 'react';
import { getHistory } from '@/features/progress/progress';
import { useLoad } from '@/lib/useLoad';

/** What is remembered about this user's answers, or null while loading. */
export function useHistory(uid: string) {
  const { data: history, failed, reload } = useLoad(useCallback(() => getHistory(uid), [uid]));
  return { history, failed, reload };
}
