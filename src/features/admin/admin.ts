import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import type { Profile } from '@/features/profile/profile';
import { withDefaults, type UserStats } from '@/features/progress/progress';
import { db } from '@/lib/firebase/client';

/** Admins are appointed by hand, by adding `admins/{uid}` in the Firebase console. */
export async function isAdmin(uid: string): Promise<boolean> {
  return (await getDoc(doc(db, 'admins', uid))).exists();
}

export type Learner = { uid: string; profile: Profile; stats: UserStats };

/** Everyone with a profile, the most recently active first. Allowed only to admins by `firestore.rules`. */
export async function getLearners(): Promise<Learner[]> {
  const [profiles, stats] = await Promise.all([
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'userStats')),
  ]);
  const statsOf = new Map(stats.docs.map((item) => [item.id, item.data()]));
  return profiles.docs
    .map((item) => ({
      uid: item.id,
      // The admin's own visit may still be on its way to the server, with no time of its own yet.
      profile: item.data({ serverTimestamps: 'estimate' }) as Profile,
      stats: withDefaults(statsOf.get(item.id)),
    }))
    .sort((a, b) => b.profile.lastActiveAt.toMillis() - a.profile.lastActiveAt.toMillis());
}
