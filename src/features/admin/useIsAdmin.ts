'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { isAdmin } from './admin';

/** Null until known. Only decides what to show: the data itself is guarded by `firestore.rules`. */
export function useIsAdmin(): boolean | null {
  const { user, status } = useAuth();
  const uid = user?.uid;
  const [known, setKnown] = useState<{ uid: string; admin: boolean } | null>(null);

  useEffect(() => {
    if (!uid) return;
    isAdmin(uid).then(
      (admin) => setKnown({ uid, admin }),
      () => setKnown({ uid, admin: false }),
    );
  }, [uid]);

  if (status === 'signedOut') return false;
  return known && known.uid === uid ? known.admin : null;
}
