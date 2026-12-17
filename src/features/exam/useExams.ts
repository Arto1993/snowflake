'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { getExams, type PastExam } from '@/features/progress/progress';

/** Saved mock exams of the signed-in user, or null while loading and for visitors. */
export function useExams(): PastExam[] | null {
  const uid = useAuth().user?.uid;
  const [loaded, setLoaded] = useState<{ uid: string; exams: PastExam[] } | null>(null);

  useEffect(() => {
    if (!uid) return;
    getExams(uid).then(
      (exams) => setLoaded({ uid, exams }),
      (error) => console.error('Could not load mock exams', error),
    );
  }, [uid]);

  return loaded && loaded.uid === uid ? loaded.exams : null;
}
