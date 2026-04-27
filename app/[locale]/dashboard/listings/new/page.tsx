import { setRequestLocale, getTranslations } from 'next-intl/server';
import { getCurrentOwner } from '@/lib/auth/current-user';
import { redirect, Link } from '@/i18n/navigation';
import ListingForm from '@/components/Listing/ListingForm';
import Icon from '@/components/UI/Icon';

export default async function NewListingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('ListingForm');

  const owner = await getCurrentOwner();
  if (!owner) redirect({ href: '/login', locale });

  return (
    <div className="py-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm mb-4" style={{ color: 'var(--stone)' }}>
        <Icon name="arrow-back" size={14} />
        {t('backToDashboard')}
      </Link>
      <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--ink)' }}>{t('create')}</h1>
      <p className="text-sm mb-5" style={{ color: 'var(--stone)' }}>{t('fourSteps')}</p>
      <ListingForm locale={locale} />
    </div>
  );
}
