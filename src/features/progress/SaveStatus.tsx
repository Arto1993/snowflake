'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInLink } from '@/features/auth/SignInLink';

/** Saves a finished quiz or exam by itself, and says how it went. */
export function SaveStatus({
  saved = false,
  save: store,
  onSaved,
}: {
  saved?: boolean;
  save: (uid: string) => Promise<void>;
  onSaved: () => void;
}) {
  const t = useTranslations('quiz');
  const { user, status } = useAuth();
  const [failed, setFailed] = useState(false);
  const saving = useRef(false);
  // A save may finish after the learner has already moved on to a new attempt: then it must not touch it.
  const shown = useRef(true);
  const uid = user?.uid;

  useEffect(() => {
    shown.current = true;
    return () => {
      shown.current = false;
    };
  }, []);

  const save = useCallback(async () => {
    if (!uid || saving.current) return;
    saving.current = true;
    setFailed(false);
    try {
      await store(uid);
      if (shown.current) onSaved();
    } catch (error) {
      console.error('Could not save the result', error);
      if (shown.current) setFailed(true);
    } finally {
      saving.current = false;
    }
  }, [uid, store, onSaved]);

  // Runs when the quiz ends, and again when a visitor comes back signed in.
  const pending = Boolean(uid) && !saved && !failed;
  useEffect(() => {
    if (pending) void save();
  }, [pending, save]);

  if (saved) return <p className="mt-4 text-sm text-muted">{t('saved')}</p>;
  if (status === 'signedOut') {
    return (
      <p className="mt-4">
        <SignInLink>{t('signIn')}</SignInLink>
      </p>
    );
  }
  if (!failed) return <p className="mt-4 text-sm text-muted">{t('saving')}</p>;
  return (
    <p role="alert" className="mt-4 flex items-center gap-3 text-danger">
      {t('saveError')}
      <button type="button" className="link min-h-11" onClick={save}>
        {t('retry')}
      </button>
    </p>
  );
}
