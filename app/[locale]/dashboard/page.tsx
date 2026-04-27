import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getCurrentOwner } from '@/lib/auth/current-user';
import { createAdmin } from '@/lib/supabase/server';
import StatusPill from '@/components/UI/StatusPill';
import Btn from '@/components/UI/Btn';
import Icon from '@/components/UI/Icon';

type ListingRow = {
  id: string;
  name: string;
  status: string;
  daily_price_jod: number;
  city: string | null;
  created_at: string;
};

export default async function DashboardHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const owner = (await getCurrentOwner())!;

  const admin = createAdmin();
  const [{ data: listingsRaw }, { data: bookingsRaw }] = await Promise.all([
    admin
      .from('listings')
      .select('id, name, status, daily_price_jod, city, created_at')
      .eq('owner_id', owner.id)
      .order('created_at', { ascending: false }),
    admin
      .from('bookings')
      .select('id, status, listing_id')
      .in(
        'listing_id',
        // We'll refetch listing ids after we have them
        ['00000000-0000-0000-0000-000000000000'], // placeholder, overwritten below
      )
      .eq('status', 'requested'),
  ]);

  const listings = (listingsRaw ?? []) as unknown as ListingRow[];

  // Fetch pending bookings for owner's listings
  let pendingCount = 0;
  if (listings.length > 0) {
    const { count } = await admin
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .in('listing_id', listings.map((l) => l.id))
      .eq('status', 'requested');
    pendingCount = count ?? 0;
  }

  const sectionHeadingStyle: React.CSSProperties = { fontFamily: 'var(--font-mono)', color: 'var(--stone)' };

  return (
    <div className="space-y-6">
      {/* Urgency band */}
      {pendingCount > 0 && (
        <div
          className="rounded-lg p-4 flex items-center gap-4"
          style={{ background: 'var(--clay-tint)', border: '1px solid var(--clay)' }}
        >
          <div className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0" style={{ background: 'var(--clay)', color: '#fff' }}>
            <Icon name="clock" size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold" style={{ color: 'var(--ink)' }}>
              <span className="num">{pendingCount}</span> {t('Dashboard.urgency.title')}
            </div>
            <div className="text-xs" style={{ color: 'var(--clay-deep)' }}>{t('Dashboard.urgency.subtitle')}</div>
          </div>
          <Link href="/dashboard/bookings">
            <Btn variant="primary" size="sm">{t('Dashboard.urgency.cta')}</Btn>
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--ink)' }}>{t('Dashboard.myListings')}</h1>
          <p className="text-sm" style={{ color: 'var(--stone)' }}>
            <span className="num">{listings.length}</span> {t('Dashboard.myListings').toLowerCase()}
          </p>
        </div>
        <Link href="/dashboard/listings/new">
          <Btn variant="olive" icon="plus">{t('Dashboard.newListing')}</Btn>
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed p-10 text-center" style={{ borderColor: 'var(--line-2)' }}>
          <Icon name="dunum" size={40} className="mx-auto mb-3 opacity-20" />
          <p style={{ color: 'var(--stone)' }}>{t('Dashboard.noListings')}</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <li key={l.id}>
              <Link href={`/dashboard/listings/${l.id}/edit`} className="block rounded-lg p-4 transition-all hover:shadow-md" style={{ background: 'var(--paper)', border: '1px solid var(--line)' }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold truncate" style={{ color: 'var(--ink)' }}>{l.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--stone)' }}>
                      {l.city ?? '—'} · <span className="num">{l.daily_price_jod}</span> JOD
                    </div>
                  </div>
                  <StatusPill
                    status={l.status === 'published' ? 'approved' : 'cancelled'}
                    label={l.status === 'published' ? t('Dashboard.published') : t('Dashboard.draft')}
                    variant="soft"
                  />
                </div>
                <div className="flex items-center justify-between mt-3 text-xs" style={{ color: 'var(--stone)' }}>
                  <span className="inline-flex items-center gap-1"><Icon name="calendar" size={12} />{l.created_at.slice(0, 10)}</span>
                  <span style={{ color: 'var(--olive)' }}>{t('Dashboard.edit')} →</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
