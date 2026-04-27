'use client';

import Image from 'next/image';
import { useRouter } from '@/i18n/navigation';
import type { ListingSummary } from '@/lib/listings/fetch';
import Icon from '@/components/UI/Icon';
import AmenityChip from '@/components/UI/AmenityChip';

interface ListingCardProps {
  listing: ListingSummary;
  selected?: boolean;
  onClick?: () => void;
  variant?: 'photo' | 'info';
}

export default function ListingCard({
  listing,
  selected = false,
  onClick,
  variant = 'photo',
}: ListingCardProps) {
  const router = useRouter();

  function handleClick() {
    if (onClick) onClick();
    router.push(`/listings/${listing.id}`);
  }

  if (variant === 'info') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="text-start w-full rounded-lg p-3 transition-all hover:shadow-md flex items-stretch gap-3"
        style={{
          background: 'var(--paper)',
          border: `1px solid ${selected ? 'var(--ink)' : 'var(--line)'}`,
          boxShadow: selected ? 'var(--shadow-md)' : 'none',
        }}
      >
        <div className="relative w-20 h-20 rounded-md overflow-hidden shrink-0" style={{ border: '1px solid var(--line-2)' }}>
          {listing.cover_photo_url ? (
            <Image src={listing.cover_photo_url} alt={listing.name} fill className="object-cover" sizes="80px" />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: 'var(--sand-2)' }}>
              <Icon name="dunum" size={24} style={{ color: 'var(--stone-2)' } as React.CSSProperties} />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate" style={{ color: 'var(--ink)' }}>{listing.name}</div>
              {listing.city && (
                <div className="text-xs flex items-center gap-1 mt-0.5" style={{ color: 'var(--stone)' }}>
                  <Icon name="pin" size={11} />{listing.city}
                </div>
              )}
            </div>
            <div className="text-end shrink-0">
              <div className="num font-bold text-sm" style={{ color: 'var(--ink)' }}>{listing.daily_price_jod}</div>
              <div className="text-[10px]" style={{ color: 'var(--stone)' }}>JOD/day</div>
            </div>
          </div>
          {listing.amenities.length > 0 && (
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              {listing.amenities.slice(0, 3).map((a) => (
                <AmenityChip key={a} amenity={a} />
              ))}
            </div>
          )}
        </div>
      </button>
    );
  }

  // photo variant (default)
  return (
    <button
      type="button"
      onClick={handleClick}
      className="text-start w-full rounded-lg overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col"
      style={{
        background: 'var(--paper)',
        border: `1px solid ${selected ? 'var(--ink)' : 'var(--line)'}`,
        boxShadow: selected ? 'var(--shadow-md)' : 'var(--shadow-sm)',
      }}
    >
      {/* Cover photo */}
      <div className="relative h-36 w-full" style={{ background: 'var(--sand-2)' }}>
        {listing.cover_photo_url ? (
          <Image
            src={listing.cover_photo_url}
            alt={listing.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: 'var(--sand-2)' }}>
            <Icon name="dunum" size={32} style={{ color: 'var(--stone-2)' } as React.CSSProperties} />
          </div>
        )}
        {/* Price pill */}
        <div
          className="absolute bottom-2 start-2 px-2 py-1 rounded-full num text-xs font-semibold"
          style={{ background: 'oklch(0.99 0.005 85 / 0.92)', color: 'var(--ink)', backdropFilter: 'blur(4px)' }}
        >
          {listing.daily_price_jod} <span className="text-[9px] opacity-60">JOD</span>
        </div>
      </div>

      {/* Card body */}
      <div className="p-3 flex flex-col gap-1">
        <div className="font-semibold text-sm truncate" style={{ color: 'var(--ink)' }}>
          {listing.name}
        </div>
        {listing.city && (
          <div className="text-xs flex items-center gap-1" style={{ color: 'var(--stone)' }}>
            <Icon name="pin" size={11} />{listing.city}
          </div>
        )}
        {listing.amenities.length > 0 && (
          <div className="flex items-center gap-1 mt-1 flex-wrap">
            {listing.amenities.slice(0, 3).map((a) => (
              <AmenityChip key={a} amenity={a} />
            ))}
            {listing.amenities.length > 3 && (
              <span className="text-[10px] num" style={{ color: 'var(--stone)' }}>+{listing.amenities.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
