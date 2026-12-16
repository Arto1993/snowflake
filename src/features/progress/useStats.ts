'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { watchStats, type UserStats } from './progress';

/** Live progress of the signed-in user, or null while loading and for visitors. */
export function useStats(): UserStats | null {
  const uid = useAuth().user?.uid;
  const [loaded, setLoaded] = useState<{ uid: string; stats: UserStats } | null>(null);

  useEffect(() => {
    if (uid) return watchStats(uid, (stats) => setLoaded({ uid, stats }));
  }, [uid]);

  // Never show one user's progress to the next person who signs in on the same page.
  return loaded && loaded.uid === uid ? loaded.stats : null;
}
