"use client";

import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import type { ListingSummary } from "@/lib/listings/fetch";

const AMENITY_ICONS: Record<string, string> = {
  electricity: "⚡",
  water: "💧",
  bathroom: "🚿",
  shade: "⛱",
  parking: "🅿",
  road_access: "🛣",
};

interface ListingCardProps {
  listing: ListingSummary;
  selected?: boolean;
  onClick?: () => void;
}

export default function ListingCard({
  listing,
  selected = false,
  onClick,
}: ListingCardProps) {
  const router = useRouter();

  function handleClick() {
    if (onClick) onClick();
    router.push(`/listings/${listing.id}`);
  }

  const displayedAmenities = listing.amenities.slice(0, 3);

  return (
    <button
      type="button"
      onClick={handleClick}
      className={[
        "w-full text-start rounded-lg border bg-white overflow-hidden",
        "transition-all hover:shadow-md cursor-pointer",
        selected
          ? "border-emerald-500 ring-2 ring-emerald-300"
          : "border-stone-200",
      ].join(" ")}
    >
      {/* Cover photo */}
      <div className="relative h-36 w-full bg-stone-100">
        {listing.cover_photo_url ? (
          <Image
            src={listing.cover_photo_url}
            alt={listing.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-300 text-4xl">
            🌿
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-3 flex flex-col gap-1">
        <div className="font-semibold text-stone-900 truncate text-sm">
          {listing.name}
        </div>
        {listing.city && (
          <div className="text-xs text-stone-500 truncate">{listing.city}</div>
        )}
        <div className="text-sm font-medium text-emerald-700">
          {listing.daily_price_jod} JOD/day
        </div>
        {displayedAmenities.length > 0 && (
          <div className="flex gap-1 mt-1">
            {displayedAmenities.map((amenity) => (
              <span
                key={amenity}
                title={amenity}
                className="text-base"
                aria-label={amenity}
              >
                {AMENITY_ICONS[amenity] ?? "•"}
              </span>
            ))}
          </div>
        )}
      </div>
    </button>
  );
}
