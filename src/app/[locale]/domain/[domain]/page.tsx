import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { DomainTest } from '@/features/practice/DomainTest';
import type { Locale } from '@/i18n/routing';
import { blueprint } from '@/lib/blueprint';
import { getSectionTitles } from '@/lib/content';
import { SITE_NAME } from '@/lib/site';

type Props = PageProps<'/[locale]/domain/[domain]'>;
type Params = { locale: Locale; domain: string };

export const dynamicParams = false;

export function generateStaticParams() {
  return blueprint.domains.map((domain) => ({ domain: domain.id }));
}

const find = (id: string) => blueprint.domains.find((domain) => domain.id === id)!;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, domain } = (await params) as Params;
  const t = await getTranslations({ locale, namespace: 'practice' });
  return { title: `${t('domainTitle', { domain: find(domain).title[locale] })} · ${SITE_NAME}` };
}

export default async function DomainPage({ params }: Props) {
  const { locale, domain } = (await params) as Params;
  setRequestLocale(locale);
  const lessons = find(domain).modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
  return <DomainTest domainId={domain} sections={getSectionTitles(lessons, locale)} />;
}
