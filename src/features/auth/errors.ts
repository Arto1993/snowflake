import { FirebaseError } from 'firebase/app';

const known = {
  'auth/invalid-credential': 'invalidCredentials',
  'auth/wrong-password': 'invalidCredentials',
  'auth/user-not-found': 'invalidCredentials',
  'auth/user-mismatch': 'invalidCredentials',
  'auth/email-already-in-use': 'emailInUse',
  'auth/weak-password': 'weakPassword',
  'auth/password-does-not-meet-requirements': 'weakPassword',
  'auth/invalid-email': 'invalidEmail',
  'auth/too-many-requests': 'tooManyRequests',
  'auth/network-request-failed': 'network',
  'auth/popup-blocked': 'popupBlocked',
  'auth/user-disabled': 'disabled',
} as const;

export type AuthErrorKey = (typeof known)[keyof typeof known] | 'generic';

const cancelled = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

/** Message key for a failed auth call, or null when the user simply closed the Google window. */
export function authErrorKey(error: unknown): AuthErrorKey | null {
  if (!(error instanceof FirebaseError)) return 'generic';
  if (cancelled.includes(error.code)) return null;
  return known[error.code as keyof typeof known] ?? 'generic';
}
