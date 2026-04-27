import { setRequestLocale, getTranslations } from 'next-intl/server';
import { getCurrentOwner } from '@/lib/auth/current-user';
import { createAdmin } from '@/lib/supabase/server';
import { differenceInDays, parseISO } from 'date-fns';
import DecideButtons from '@/components/Dashboard/DecideButtons';
import StatusPill from '@/components/UI/StatusPill';
import Icon from '@/components/UI/Icon';

type Booking = {
  id: string;
  renter_name: string;
  renter_phone: string;
  start_date: string;
  end_date: string;
  status: 'requested' | 'approved' | 'rejected' | 'cancelled';
  created_at: string;
  listing_name: string;
  listing_price: number;
};

export default async function BookingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const owner = (await getCurrentOwner())!;
  const admin = createAdmin();

  const { data: ownerListings } = await admin
    .from('listings')
    .select('id, name, daily_price_jod')
    .eq('owner_id', owner.id) as { data: Array<{ id: string; name: string; daily_price_jod: number }> | null };

  const listingIds = (ownerListings ?? []).map((l) => l.id);
  const listingMap = Object.fromEntries((ownerListings ?? []).map((l) => [l.id, l]));

  let bookings: Booking[] = [];
  if (listingIds.length > 0) {
    const { data } = await admin
      .from('bookings')
      .select('id, listing_id, renter_name, renter_phone, start_date, end_date, status, created_at')
      .in('listing_id', listingIds)
      .order('created_at', { ascending: false }) as { data: Array<{
        id: string; listing_id: string; renter_name: string; renter_phone: string;
        start_date: string; end_date: string; status: string; created_at: string;
      }> | null };
    bookings = (data ?? []).map((b) => ({
      ...b,
      status: b.status as Booking['status'],
      listing_name: listingMap[b.listing_id]?.name ?? '—',
      listing_price: listingMap[b.listing_id]?.daily_price_jod ?? 0,
    }));
  }

  const sectionHeadingStyle: React.CSSProperties = { fontFamily: 'var(--font-mono)', color: 'var(--stone)' };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--ink)' }}>{t('Dashboard.incomingRequests')}</h1>
        <p className="text-sm" style={{ color: 'var(--stone)' }}>{t('Dashboard.urgency.subtitle')}</p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed p-10 text-center" style={{ borderColor: 'var(--line-2)' }}>
          <Icon name="calendar" size={40} className="mx-auto mb-3 opacity-20" />
          <p style={{ color: 'var(--stone)' }}>{t('Dashboard.noRequests')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {bookings.map((b) => {
            const days = differenceInDays(parseISO(b.end_date), parseISO(b.start_date)) + 1;
            const totalPrice = days * b.listing_price;

            return (
              <div
                key={b.id}
                className="rounded-lg p-4 flex flex-wrap items-center gap-4"
                style={{ background: 'var(--paper)', border: '1px solid var(--line)' }}
              >
                <div className="flex-1 min-w-[200px] space-y-0.5">
                  <div className="font-semibold" style={{ color: 'var(--ink)' }}>{b.listing_name}</div>
                  <div className="text-xs" style={{ color: 'var(--stone)' }}>
                    {b.renter_name} · <span dir="ltr" className="num">{b.renter_phone}</span>
                  </div>
                  <div className="text-xs num mt-0.5" dir="ltr" style={{ color: 'var(--stone-2)' }}>
                    {b.start_date} → {b.end_date}
                  </div>
                </div>
                <div className="text-end shrink-0">
                  <div className="num font-bold" style={{ color: 'var(--ink)' }}>
                    {totalPrice} <span className="text-xs" style={{ color: 'var(--stone)' }}>{t('Listing.perDayShort')}</span>
                  </div>
                  <div className="text-[10px]" style={{ color: 'var(--stone)' }}>
                    {b.listing_price} × {days}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusPill status={b.status} variant="ticker" />
                  {b.status === 'requested' && <DecideButtons bookingId={b.id} />}
                  {b.status === 'approved' && (
                    <a
                      href={`https://wa.me/${b.renter_phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-white"
                      style={{ background: 'var(--moss)' }}
                    >
                      <Icon name="whatsapp" size={13} />
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
