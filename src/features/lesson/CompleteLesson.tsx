'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInLink } from '@/features/auth/SignInLink';
import { completeLesson } from '@/features/progress/progress';
import { useStats } from '@/features/progress/useStats';

export function CompleteLesson({ lessonId }: { lessonId: string }) {
  const t = useTranslations('lesson');
  const { user, status } = useAuth();
  const stats = useStats();
  const [failed, setFailed] = useState(false);

  if (status === 'signedOut') return <SignInLink>{t('signIn')}</SignInLink>;
  if (stats && lessonId in stats.lessons) {
    return (
      <p role="status" className="font-medium">
        ✓ {t('completed')}
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        className="btn-primary w-full sm:w-auto"
        disabled={!user || !stats}
        onClick={() => {
          setFailed(false);
          completeLesson(user!.uid, lessonId).catch(() => setFailed(true));
        }}
      >
        {t('complete')}
      </button>
      {failed && (
        <p role="alert" className="text-danger">
          {t('saveError')}
        </p>
      )}
    </div>
  );
}
