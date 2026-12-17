'use client';

import type { User } from 'firebase/auth';
import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { Field } from '@/components/Field';
import { useAuth } from '@/features/auth/AuthProvider';
import { authErrorKey, type AuthErrorKey } from '@/features/auth/errors';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { AppSettings } from './AppSettings';
import { NAME_MAX, saveProfile, type Profile } from './profile';

export function ProfileSettings() {
  const t = useTranslations('profile');
  return (
    <RequireAuth>
      {({ user, profile }) => (
        <div className="mx-auto flex max-w-xl flex-col gap-12">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t('title')}</h1>
            <EditForm user={user} profile={profile} />
          </div>
          <AppSettings uid={user.uid} />
          <DeleteAccount user={user} />
        </div>
      )}
    </RequireAuth>
  );
}

function EditForm({ user, profile }: { user: User; profile: Profile }) {
  const t = useTranslations('profile');
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState('saving');
    try {
      await saveProfile(user.uid, {
        displayName: String(form.get('name')).trim(),
        examDate: String(form.get('examDate')) || null,
      });
      setState('saved');
    } catch {
      setState('failed');
    }
  }

  return (
    <form onSubmit={submit} onChange={() => setState('idle')} className="mt-8 flex flex-col gap-5">
      <Field
        label={t('name')}
        name="name"
        autoComplete="name"
        defaultValue={profile.displayName}
        maxLength={NAME_MAX}
        required
      />
      <Field label={t('email')} value={user.email ?? ''} readOnly />
      <Field
        label={t('examDate')}
        name="examDate"
        type="date"
        defaultValue={profile.examDate ?? ''}
        hint={t('examDateHint')}
      />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-primary" disabled={state === 'saving'}>
          {t('save')}
        </button>
        {state === 'saved' && <p role="status">{t('saved')}</p>}
        {state === 'failed' && (
          <p role="alert" className="text-danger">
            {t('saveError')}
          </p>
        )}
      </div>
    </form>
  );
}

function DeleteAccount({ user }: { user: User }) {
  const t = useTranslations();
  const { deleteAccount } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const hasPassword = user.providerData.some((provider) => provider.providerId === 'password');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get('password') ?? '');
    setBusy(true);
    setError(null);
    try {
      // On success the session ends and RequireAuth takes the visitor away from this page.
      await deleteAccount(hasPassword ? password : null);
    } catch (failure) {
      setError(authErrorKey(failure));
      setBusy(false);
    }
  }

  return (
    <section className="border-t border-line pt-8">
      <h2 className="text-xl font-semibold">{t('profile.deleteTitle')}</h2>
      <p className="mt-2 text-muted">{t('profile.deleteLead')}</p>
      {!open ? (
        <button type="button" className="btn-danger mt-5" onClick={() => setOpen(true)}>
          {t('profile.deleteStart')}
        </button>
      ) : (
        <form onSubmit={submit} className="mt-5 flex flex-col gap-5">
          {hasPassword ? (
            <Field
              label={t('profile.deletePassword')}
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          ) : (
            <p>{t('profile.deleteGoogle')}</p>
          )}
          {error && (
            <p role="alert" className="text-danger">
              {t(`auth.errors.${error}`)}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-danger" disabled={busy}>
              {busy ? t('auth.working') : t('profile.deleteConfirm')}
            </button>
            <button type="button" className="btn-quiet" onClick={() => setOpen(false)} disabled={busy}>
              {t('profile.cancel')}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
