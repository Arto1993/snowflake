import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { StartButton } from '@/features/auth/StartButton';
import { PartitionMap } from '@/features/course/PartitionMap';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

const steps = ['learn', 'check', 'repair', 'mock'] as const;

export default function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = use(params);
  setRequestLocale(locale as Locale);
  const t = useTranslations('home');

  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      <section className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">{t('title')}</h1>
        <p className="mt-5 text-lg text-muted">{t('lead')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <StartButton />
          <Link href="/course" className="btn-quiet">
            {t('seeCourse')}
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">{t('mapTitle')}</h2>
        <p className="mt-2 mb-8 text-muted">{t('mapLead')}</p>
        <PartitionMap />
      </section>

      <section>
        <h2 className="text-2xl font-semibold">{t('stepsTitle')}</h2>
        <ol className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step} className="border-t-2 border-primary pt-4">
              <h3 className="text-lg font-semibold">
                {i + 1}. {t(`steps.${step}.title`)}
              </h3>
              <p className="mt-2 text-muted">{t(`steps.${step}.body`)}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
