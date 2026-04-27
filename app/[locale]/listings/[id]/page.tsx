import { setRequestLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { createAdmin } from '@/lib/supabase/server';
import { getPhotoUrl } from '@/lib/storage/photo-url';
import { ListingMap } from '@/components/Map';
import AvailabilityCalendar from '@/components/Booking/AvailabilityCalendar';
import BookingRequestForm from '@/components/Booking/BookingRequestForm';
import { Link } from '@/i18n/navigation';
import TopNav from '@/components/UI/TopNav';
import Icon from '@/components/UI/Icon';
import AmenityChip from '@/components/UI/AmenityChip';
import DunumViz from '@/components/UI/DunumViz';
import Btn from '@/components/UI/Btn';
import Image from 'next/image';

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const admin = createAdmin();

  const { data: listing } = await admin
    .from('listings')
    .select('*')
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle() as { data: Record<string, any> | null };

  if (!listing) notFound();

  const { data: photos } = await admin
    .from('listing_photos')
    .select('id, storage_path, position')
    .eq('listing_id', id)
    .order('position') as { data: Array<{ id: string; storage_path: string; position: number }> | null };

  const { data: bookedRanges } = await admin
    .from('bookings')
    .select('start_date, end_date')
    .eq('listing_id', id)
    .eq('status', 'approved') as { data: Array<{ start_date: string; end_date: string }> | null };

  const photoUrls = (photos ?? []).map((p) => getPhotoUrl(p.storage_path));

  const sectionHeading = 'text-[10px] uppercase tracking-widest mb-3 font-semibold';
  const sectionHeadingStyle: React.CSSProperties = { fontFamily: 'var(--font-mono)', color: 'var(--stone)' };
  const dividerStyle: React.CSSProperties = { borderColor: 'var(--line)' };

  return (
    <main style={{ background: 'var(--cream)', minHeight: '100vh' }}>
      <TopNav role="renter" />

      <div className="mx-auto max-w-[1200px] px-5 py-6">
        {/* Back */}
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm mb-4" style={{ color: 'var(--stone)' }}>
          <Icon name="arrow-back" size={14} />
          {t('Common.backToResults')}
        </Link>

        {/* Photo grid */}
        {photoUrls.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 h-64 md:h-72 rounded-xl overflow-hidden mb-5" style={{ border: '1px solid var(--line)' }}>
            <div className="col-span-2 row-span-2 relative bg-[var(--sand-2)]">
              <Image src={photoUrls[0]} alt={listing.name} fill className="object-cover" sizes="50vw" />
            </div>
            {photoUrls.slice(1, 5).map((url, i) => (
              <div key={i} className="relative bg-[var(--sand-2)]">
                <Image src={url} alt="" fill className="object-cover" sizes="25vw" />
              </div>
            ))}
          </div>
        ) : (
          <div className="h-48 rounded-xl mb-5 flex items-center justify-center" style={{ background: 'var(--sand-2)', border: '1px solid var(--line)' }}>
            <Icon name="camera" size={40} style={{ color: 'var(--stone-2)' } as React.CSSProperties} />
          </div>
        )}

        {/* Two-column: content + sticky dock */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
          {/* Main content */}
          <div>
            {/* Title row */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b" style={dividerStyle}>
              <div>
                <div className={sectionHeading} style={sectionHeadingStyle}>
                  {t('Listing.landIn')} {listing.city ?? ''}
                </div>
                <h1 className="text-3xl font-bold leading-tight" style={{ color: 'var(--ink)' }}>{listing.name}</h1>
              </div>
              <div className="text-end shrink-0">
                <div className="num text-3xl font-bold" style={{ color: 'var(--ink)' }}>{listing.daily_price_jod}</div>
                <div className="text-xs" style={{ color: 'var(--stone)' }}>{t('Listing.perDay')}</div>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 my-5">
              {listing.area_value && (
                <div className="rounded-lg p-3" style={{ background: 'var(--sand)' }}>
                  <div className={sectionHeading + ' mb-1.5'} style={sectionHeadingStyle}>{t('Listing.area')}</div>
                  <DunumViz value={listing.area_value} unit={listing.area_unit === 'dunum' ? 'dunum' : 'm2'} />
                </div>
              )}
              {listing.max_persons && (
                <div className="rounded-lg p-3 flex items-center gap-3" style={{ background: 'var(--sand)' }}>
                  <Icon name="persons" size={28} style={{ color: 'var(--ink-2)' } as React.CSSProperties} />
                  <div>
                    <div className={sectionHeading + ' mb-0.5'} style={sectionHeadingStyle}>{t('Listing.maxPersons')}</div>
                    <div className="font-bold">
                      <span className="num">{listing.max_persons}</span>{' '}
                      <span className="text-xs font-normal" style={{ color: 'var(--stone)' }}>{t('Listing.persons')}</span>
                    </div>
                  </div>
                </div>
              )}
              <div className="rounded-lg p-3 flex items-center gap-3" style={{ background: 'var(--sand)' }}>
                <Icon name="clock" size={28} style={{ color: 'var(--ink-2)' } as React.CSSProperties} />
                <div>
                  <div className={sectionHeading + ' mb-0.5'} style={sectionHeadingStyle}>{t('Listing.perDay')}</div>
                  <div className="font-bold text-sm">{t('Listing.rentalHours')}</div>
                </div>
              </div>
            </div>

            {/* Amenities */}
            {listing.amenities?.length > 0 && (
              <section className="py-5 border-t" style={dividerStyle}>
                <h2 className={sectionHeading} style={sectionHeadingStyle}>{t('Listing.amenities')}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {(listing.amenities as string[]).map((a) => (
                    <div key={a} className="flex items-center gap-2.5 py-2">
                      <span className="w-9 h-9 rounded-md inline-flex items-center justify-center" style={{ background: 'var(--sand)', color: 'var(--olive-deep)' }}>
                        <Icon name={a as any} size={18} />
                      </span>
                      <span className="text-sm">{t(`Amenities.${a as 'electricity'}` as any)}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Description */}
            {listing.description && (
              <section className="py-5 border-t" style={dividerStyle}>
                <h2 className={sectionHeading} style={sectionHeadingStyle}>{t('Listing.description')}</h2>
                <p className="text-base leading-relaxed" style={{ color: 'var(--ink-2)', textWrap: 'pretty' as any }}>{listing.description}</p>
              </section>
            )}

            {/* Rules */}
            {listing.rules && (
              <section className="py-5 border-t" style={dividerStyle}>
                <h2 className={sectionHeading} style={sectionHeadingStyle}>{t('Listing.rules')}</h2>
                <p className="text-base" style={{ color: 'var(--ink-2)' }}>{listing.rules}</p>
              </section>
            )}

            {/* Map */}
            <section className="py-5 border-t" style={dividerStyle}>
              <h2 className={sectionHeading} style={sectionHeadingStyle}>{t('Listing.location')}</h2>
              <div className="h-72 rounded-xl overflow-hidden" style={{ border: '1px solid var(--line)' }}>
                <ListingMap
                  pinLat={listing.pin_lat}
                  pinLng={listing.pin_lng}
                  boundaryPoints={listing.boundary_points}
                />
              </div>
            </section>

            {/* Availability calendar (non-sticky context) */}
            <section className="py-5 border-t" style={dividerStyle}>
              <h2 className={sectionHeading} style={sectionHeadingStyle}>{t('Listing.availability')}</h2>
              <AvailabilityCalendar bookedRanges={bookedRanges ?? []} />
            </section>
          </div>

          {/* Sticky booking dock */}
          <aside className="lg:sticky lg:top-6 self-start">
            <div className="rounded-xl overflow-hidden" style={{ background: 'var(--paper)', border: '1px solid var(--line-2)', boxShadow: 'var(--shadow-md)' }}>
              <div className="p-4 border-b" style={{ borderColor: 'var(--line)' }}>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="num text-2xl font-bold" style={{ color: 'var(--ink)' }}>{listing.daily_price_jod}</span>
                    <span className="text-sm ms-1" style={{ color: 'var(--stone)' }}>{t('Listing.perDay')}</span>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <BookingRequestForm
                  listingId={listing.id}
                  listingName={listing.name}
                  locale={locale}
                  dailyPrice={listing.daily_price_jod}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
