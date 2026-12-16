import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { Locale } from '@/i18n/routing';
import { db } from '@/lib/firebase/client';

export type Profile = {
  displayName: string;
  locale: Locale;
  /** Calendar day as YYYY-MM-DD, so it means the same day in every time zone. */
  examDate: string | null;
  createdAt: Timestamp;
  lastActiveAt: Timestamp;
};

export const NAME_MAX = 80;

const profileRef = (uid: string) => doc(db, 'users', uid);

/** Creates the profile on first sign-in, otherwise records the visit. */
export async function touchProfile(user: User, locale: Locale, displayName?: string) {
  const ref = profileRef(user.uid);
  if ((await getDoc(ref)).exists()) {
    await updateDoc(ref, { lastActiveAt: serverTimestamp() });
    return;
  }
  await setDoc(ref, {
    displayName: (displayName ?? user.displayName ?? '').trim().slice(0, NAME_MAX),
    locale,
    examDate: null,
    createdAt: serverTimestamp(),
    lastActiveAt: serverTimestamp(),
  });
}

export function watchProfile(uid: string, onChange: (profile: Profile | null) => void) {
  return onSnapshot(
    profileRef(uid),
    (snapshot) => onChange(snapshot.exists() ? (snapshot.data() as Profile) : null),
    () => onChange(null),
  );
}

export function saveProfile(
  uid: string,
  changes: Partial<Pick<Profile, 'displayName' | 'locale' | 'examDate'>>,
) {
  return updateDoc(profileRef(uid), changes);
}

/** Erases everything stored about a user. Deleting a document does not delete its subcollections. */
export async function deleteUserData(uid: string) {
  for (const name of ['attempts', 'review']) {
    const page = query(collection(db, 'users', uid, name), limit(400));
    for (let found = await getDocs(page); !found.empty; found = await getDocs(page)) {
      const batch = writeBatch(db);
      found.docs.forEach((item) => batch.delete(item.ref));
      await batch.commit();
    }
  }
  await deleteDoc(doc(db, 'userStats', uid));
  await deleteDoc(profileRef(uid));
}
