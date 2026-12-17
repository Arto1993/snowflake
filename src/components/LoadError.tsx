import { useTranslations } from 'next-intl';

export function LoadError({ children, retry }: { children: string; retry: () => void }) {
  const t = useTranslations('quiz');
  return (
    <p role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-danger">
      {children}
      <button type="button" className="link min-h-11" onClick={retry}>
        {t('retry')}
      </button>
    </p>
  );
}
