'use client';

import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { useLocale } from 'next-intl';
import { createContext, use, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { deleteUserData, touchProfile, watchProfile, type Profile } from '@/features/profile/profile';
import { auth } from '@/lib/firebase/client';

type Session =
  | { status: 'loading'; user: null; profile: null }
  | { status: 'signedOut'; user: null; profile: null }
  /** `profile` is null for a moment after sign-in, until Firestore answers. */
  | { status: 'signedIn'; user: User; profile: Profile | null };

type Auth = Session & {
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  /** Asks for proof of identity again, then erases the data and the account. */
  deleteAccount: (password: string | null) => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

/**
 * Tests in progress are kept in the browser, not in the account. On a shared computer the next
 * person must not carry on with them, or save them as their own.
 */
function forgetTestsInProgress() {
  for (const [storage, prefix] of [
    [sessionStorage, 'quiz:'],
    [localStorage, 'exam:'],
  ] as const) {
    Object.keys(storage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => storage.removeItem(key));
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const localeRef = useRef(locale);
  // Set during sign-up: the account exists before its display name does.
  const newName = useRef<string | undefined>(undefined);
  const [session, setSession] = useState<Session>({ status: 'loading', user: null, profile: null });

  useEffect(() => {
    localeRef.current = locale;
    auth.languageCode = locale;
  }, [locale]);

  useEffect(() => {
    let stopWatching = () => {};
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopWatching();
      stopWatching = () => {};
      if (!user) {
        setSession({ status: 'signedOut', user: null, profile: null });
        return;
      }
      setSession({ status: 'signedIn', user, profile: null });
      stopWatching = watchProfile(user.uid, (profile) =>
        setSession({ status: 'signedIn', user, profile }),
      );
      touchProfile(user, localeRef.current, newName.current).catch((error) =>
        console.error('Could not load the profile', error),
      );
    });
    return () => {
      stopWatching();
      stopAuth();
    };
  }, []);

  const value = useMemo<Auth>(
    () => ({
      ...session,
      async signUp(name, email, password) {
        newName.current = name;
        try {
          const { user } = await createUserWithEmailAndPassword(auth, email, password);
          // The account works without these two, so a failure here must not look like a failed sign-up.
          await Promise.allSettled([
            updateProfile(user, { displayName: name }),
            sendEmailVerification(user),
          ]);
        } finally {
          newName.current = undefined;
        }
      },
      async signInWithGoogle() {
        await signInWithPopup(auth, new GoogleAuthProvider());
      },
      async signOut() {
        forgetTestsInProgress();
        await signOut(auth);
      },
      async deleteAccount(password) {
        const user = auth.currentUser;
        if (!user) return;
        if (password === null) {
          await reauthenticateWithPopup(user, new GoogleAuthProvider());
        } else {
          await reauthenticateWithCredential(
            user,
            EmailAuthProvider.credential(user.email ?? '', password),
          );
        }
        await deleteUserData(user.uid);
        await deleteUser(user);
        forgetTestsInProgress();
      },
    }),
    [session],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
