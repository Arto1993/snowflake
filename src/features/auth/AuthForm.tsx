'use client';

import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Field } from '@/components/Field';
import { NAME_MAX } from '@/features/profile/profile';
import { Link, useRouter } from '@/i18n/navigation';
import { auth } from '@/lib/firebase/client';
import { useAuth } from './AuthProvider';
import { authErrorKey, type AuthErrorKey } from './errors';
import { takeReturnPage } from './returnTo';

export type AuthMode = 'signIn' | 'signUp' | 'reset';

const PASSWORD_MIN = 8;

export function AuthForm({ mode }: { mode: AuthMode }) {
  const t = useTranslations('auth');
  const router = useRouter();
  const { status, signUp, signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);

  // Covers both a finished sign-in and a signed-in user opening this page directly.
  useEffect(() => {
    if (status === 'signedIn') router.replace(takeReturnPage());
  }, [status, router]);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      setError(authErrorKey(failure));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim();
    const password = String(form.get('password') ?? '');

    if (mode === 'signUp' && password.length < PASSWORD_MIN) {
      setError('weakPassword');
      return;
    }
    void run(async () => {
      if (mode === 'signIn') await signInWithEmailAndPassword(auth, email, password);
      if (mode === 'signUp') await signUp(String(form.get('name')).trim(), email, password);
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email).catch((failure) => {
          // Never reveal whether an address has an account here.
          if (failure?.code !== 'auth/user-not-found') throw failure;
        });
        setResetSentTo(email);
      }
    });
  }

  const errorId = useId();
  // Which field an error is about, so that a screen reader announces it with that field.
  const errorField = error
    ? (
        { invalidEmail: 'email', emailInUse: 'email', weakPassword: 'password', invalidCredentials: 'password' } as Partial<
          Record<AuthErrorKey, 'email' | 'password'>
        >
      )[error]
    : undefined;

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight">{t(`${mode}Title`)}</h1>
      <p className="mt-3 text-muted">{t(`${mode}Lead`)}</p>

      {resetSentTo ? (
        <p role="status" className="mt-8 border-l-4 border-primary bg-tint px-4 py-3">
          {t('resetSent', { email: resetSentTo })}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
          {mode === 'signUp' && (
            <Field label={t('name')} name="name" autoComplete="name" maxLength={NAME_MAX} required />
          )}
          <Field
            label={t('email')}
            name="email"
            type="email"
            autoComplete="email"
            errorId={errorField === 'email' ? errorId : undefined}
            required
          />
          {mode !== 'reset' && (
            <Field
              label={t('password')}
              name="password"
              type="password"
              autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
              hint={mode === 'signUp' ? t('passwordHint') : undefined}
              errorId={errorField === 'password' ? errorId : undefined}
              required
            />
          )}
          {error && (
            <p id={errorId} role="alert" className="text-danger">
              {t(`errors.${error}`)}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? t('working') : t({ signIn: 'signIn', signUp: 'signUp', reset: 'sendLink' }[mode] as 'signIn')}
          </button>
        </form>
      )}

      {mode !== 'reset' && (
        <>
          <p className="my-5 text-center text-sm text-muted">{t('or')}</p>
          <button
            type="button"
            className="btn-quiet w-full"
            disabled={busy}
            onClick={() => run(signInWithGoogle)}
          >
            {t('google')}
          </button>
        </>
      )}

      <div className="mt-8 flex flex-col gap-2">
        {mode === 'signIn' && (
          <>
            <p>
              <Link href="/reset-password" className="link">
                {t('forgot')}
              </Link>
            </p>
            <p>
              {t('noAccount')}{' '}
              <Link href="/sign-up" className="link">
                {t('signUp')}
              </Link>
            </p>
          </>
        )}
        {mode === 'signUp' && (
          <p>
            {t('haveAccount')}{' '}
            <Link href="/sign-in" className="link">
              {t('signIn')}
            </Link>
          </p>
        )}
        {mode === 'reset' && (
          <p>
            <Link href="/sign-in" className="link">
              {t('backToSignIn')}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
