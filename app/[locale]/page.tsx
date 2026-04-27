import { setRequestLocale, getTranslations } from 'next-intl/server';
import { fetchPublishedListings } from '@/lib/listings/fetch';
import { createServer } from '@/lib/supabase/server';
import FilterBar from './FilterBar';
import HomeClient from './HomeClient';
import TopNav from '@/components/UI/TopNav';

export default async function HomePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const sp = await searchParams;

  function getString(val: string | string[] | undefined): string | undefined {
    if (!val) return undefined;
    return Array.isArray(val) ? val[0] : val;
  }

  const cityParam    = getString(sp.city);
  const priceMinParam = getString(sp.priceMin);
  const priceMaxParam = getString(sp.priceMax);
  const dateFromParam = getString(sp.dateFrom);
  const dateToParam   = getString(sp.dateTo);

  const [listings, supabase] = await Promise.all([
    fetchPublishedListings({
      city: cityParam,
      priceMin: priceMinParam ? parseFloat(priceMinParam) : undefined,
      priceMax: priceMaxParam ? parseFloat(priceMaxParam) : undefined,
      dateFrom: dateFromParam,
      dateTo: dateToParam,
    }),
    createServer(),
  ]);

  const { data: { user } } = await supabase.auth.getUser();
  const role = user ? 'owner' : 'renter';

  return (
    <main className="flex-1 flex flex-col" style={{ background: 'var(--cream)' }}>
      <TopNav role={role} currentPage="home" />

      {/* Title + subtitle */}
      <div className="mx-auto max-w-[1400px] w-full px-5 pt-4 pb-2">
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--ink)' }}>{t('Home.title')}</h1>
        <p className="text-sm" style={{ color: 'var(--stone)' }}>{t('Home.subtitle')}</p>
      </div>

      <FilterBar
        initialCity={cityParam ?? ''}
        initialPriceMin={priceMinParam ?? ''}
        initialPriceMax={priceMaxParam ?? ''}
        initialDateFrom={dateFromParam ?? ''}
        initialDateTo={dateToParam ?? ''}
      />

      <HomeClient listings={listings} />
    </main>
  );
}
