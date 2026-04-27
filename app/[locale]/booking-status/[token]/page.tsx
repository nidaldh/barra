import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { createAdmin } from '@/lib/supabase/server';
import { format, differenceInDays, parseISO } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import TopNav from '@/components/UI/TopNav';
import Icon from '@/components/UI/Icon';
import StatusPill from '@/components/UI/StatusPill';

type BookingStatus = 'requested' | 'approved' | 'rejected' | 'cancelled';

export default async function BookingStatusPage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  setRequestLocale(locale);

  const tStatus = await getTranslations('BookingStatus');
  const tBooking = await getTranslations('Booking');
  const tL = await getTranslations('Listing');

  const admin = createAdmin();

  const { data: booking, error: bookingError } = await admin
    .from('bookings')
    .select('*')
    .eq('status_token', token)
    .single();

  if (bookingError || !booking) notFound();

  const { data: listing, error: listingError } = await admin
    .from('listings')
    .select('id, name, city, owner_id, daily_price_jod')
    .eq('id', booking.listing_id)
    .single();

  if (listingError || !listing) notFound();

  let ownerPhone: string | null = null;
  if (booking.status === 'approved') {
    const { data: profile } = await admin
      .from('profiles')
      .select('phone')
      .eq('id', listing.owner_id)
      .single();
    ownerPhone = profile?.phone ?? null;
  }

  const status = booking.status as BookingStatus;
  const dateLocale = locale === 'ar' ? ar : enUS;
  const formatDate = (dateStr: string) => {
    try { return format(new Date(dateStr), 'd MMMM yyyy', { locale: dateLocale }); }
    catch { return dateStr; }
  };

  const days = differenceInDays(parseISO(booking.end_date), parseISO(booking.start_date)) + 1;
  const totalPrice = days * listing.daily_price_jod;

  // Journey strip data
  const steps = [
    { key: 'submitted', label: tStatus('step.submitted') },
    { key: 'review',    label: tStatus('step.review') },
    { key: 'decision',  label: tStatus('step.decision') },
  ];
  const reached = status === 'approved' || status === 'rejected' ? 3 : 2;
  const accentColor = status === 'approved' ? 'var(--moss)' : status === 'rejected' ? 'var(--stone)' : 'var(--clay)';

  return (
    <main style={{ background: 'var(--cream)', minHeight: '100vh' }}>
      <TopNav role="renter" />

      <div className="mx-auto max-w-xl px-5 py-10">
        {/* Back */}
        <Link href="/" className="text-sm inline-flex items-center gap-1.5 mb-6" style={{ color: 'var(--stone)' }}>
          <Icon name="arrow-back" size={14} />
          {tBooking('browseOther')}
        </Link>

        {/* Headline */}
        <div className="text-xs uppercase tracking-widest mb-2 num" style={{ fontFamily: 'var(--font-mono)', color: 'var(--stone)' }}>
          {tStatus('title')} · #{String(booking.id).toUpperCase().slice(0, 8)}
        </div>
        <h1 className="text-3xl font-bold mb-1" style={{ color: 'var(--ink)' }}>
          {status === 'approved' ? tStatus('approved') : tStatus('waitingOwner')}
        </h1>
        <p className="mb-6 text-sm" style={{ color: 'var(--stone)' }}>
          {status === 'approved' ? tStatus('approvedDesc') : tStatus('waitingDesc')}
        </p>

        {/* Journey strip */}
        <div className="rounded-xl p-5 mb-5" style={{ background: 'var(--paper)', border: '1px solid var(--line)' }}>
          <div className="relative flex justify-between">
            {/* Track background */}
            <div className="absolute top-3.5 start-4 end-4 h-px" style={{ background: 'var(--line-2)' }} />
            {/* Track fill */}
            <div
              className="absolute top-3.5 start-4 h-px transition-all"
              style={{
                width: `calc((100% - 32px) * ${(reached - 1) / (steps.length - 1)})`,
                background: accentColor,
              }}
            />
            {steps.map((step, i) => {
              const isReached = i < reached;
              const isActive = i === reached - 1;
              return (
                <div key={step.key} className="relative flex flex-col items-center gap-1 z-10" style={{ width: 80 }}>
                  <span
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center"
                    style={{
                      background: isReached ? accentColor : 'var(--paper)',
                      border: `2px solid ${isReached ? accentColor : 'var(--line-2)'}`,
                      color: isReached ? '#fff' : 'var(--stone-2)',
                    }}
                  >
                    {isReached && i < reached - 1
                      ? <Icon name="check" size={12} strokeWidth={3} />
                      : <span className="num text-[11px] font-bold">{i + 1}</span>
                    }
                  </span>
                  <span
                    className="text-[11px] text-center"
                    style={{ color: isActive ? 'var(--ink)' : 'var(--stone)', fontWeight: isActive ? 600 : 400 }}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Details card */}
        <div className="rounded-xl overflow-hidden" style={{ background: 'var(--paper)', border: '1px solid var(--line)' }}>
          <div className="p-4 border-b" style={{ borderColor: 'var(--line)' }}>
            <div className="font-bold" style={{ color: 'var(--ink)' }}>
              {listing.name}{listing.city ? ` — ${listing.city}` : ''}
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px" style={{ background: 'var(--line)' }}>
            {[
              { k: tStatus('dates'),      v: <span dir="ltr">{formatDate(booking.start_date)} → {formatDate(booking.end_date)}</span> },
              { k: tL('total'),           v: <span className="num font-bold">{totalPrice} {tL('perDayShort')}</span> },
              { k: tStatus('renterName'), v: booking.renter_name },
              { k: tStatus('createdAt'), v: formatDate(booking.created_at) },
              { k: tStatus('status'),    v: <StatusPill status={status} variant="soft" /> },
              { k: tStatus('pricePerDay'), v: <span className="num">{listing.daily_price_jod} {tL('perDayShort')}</span> },
            ].map((row, i) => (
              <div key={i} className="p-3" style={{ background: 'var(--paper)' }}>
                <dt className="text-[10px] uppercase tracking-widest mb-1" style={{ fontFamily: 'var(--font-mono)', color: 'var(--stone)' }}>{row.k}</dt>
                <dd className="font-medium text-sm">{row.v}</dd>
              </div>
            ))}
          </dl>

          {/* Actions */}
          {status === 'approved' && ownerPhone && (
            <div className="p-4 border-t" style={{ borderColor: 'var(--line)' }}>
              <a
                href={`https://wa.me/${ownerPhone.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-base font-medium text-white"
                style={{ background: 'var(--moss)' }}
              >
                <Icon name="whatsapp" size={16} />
                {tBooking('contactOwner')} <span className="num opacity-80 text-sm">{ownerPhone}</span>
              </a>
            </div>
          )}
          {(status === 'rejected' || status === 'requested') && (
            <div className="p-4 border-t" style={{ borderColor: 'var(--line)' }}>
              <Link
                href="/"
                className="w-full inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium"
                style={{ background: 'var(--sand)', color: 'var(--ink)', border: '1px solid var(--line-2)' }}
              >
                <Icon name="arrow-back" size={14} />
                {tBooking('browseOther')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
