import { useTranslations } from 'next-intl';
import { LoadError } from '@/components/LoadError';

/** Stands in for a test while its questions are on the way. */
export function BankStatus({ title, failed, retry }: { title: string; failed: boolean; retry: () => void }) {
  const t = useTranslations();
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {failed ? (
        <LoadError retry={retry}>{t('practice.loadError')}</LoadError>
      ) : (
        <p role="status" className="mt-4 text-muted">
          {t('common.loading')}
        </p>
      )}
    </>
  );
}
