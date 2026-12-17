'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { watchHistory } from '@/features/progress/progress';
import { localDay } from '@/lib/days';
import { dueQuestions } from '@/lib/quiz';

/** How many questions are waiting to be repeated today. Zero for visitors and while loading. */
export function useDueCount(): number {
  const uid = useAuth().user?.uid;
  const [due, setDue] = useState<{ uid: string; count: number } | null>(null);

  useEffect(() => {
    if (!uid) return;
    return watchHistory(uid, (history) => setDue({ uid, count: dueQuestions(history, localDay(new Date())).length }));
  }, [uid]);

  return due && due.uid === uid ? due.count : 0;
}
