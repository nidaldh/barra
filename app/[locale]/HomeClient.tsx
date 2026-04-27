"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MapView } from "@/components/Map";
import ListingCard from "@/components/Map/ListingCard";
import type { ListingSummary } from "@/lib/listings/fetch";

interface HomeClientProps {
  listings: ListingSummary[];
}

export default function HomeClient({ listings }: HomeClientProps) {
  const t = useTranslations("Home");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function handleSelectListing(id: string) {
    setSelectedId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row gap-0 overflow-hidden">
      {/* Map panel — takes 60% on md+ */}
      <div className="w-full md:w-[60%] h-[400px] md:h-full relative">
        <MapView
          listings={listings}
          onSelectListing={handleSelectListing}
          selectedId={selectedId}
        />
      </div>

      {/* Listings panel — takes 40% on md+ */}
      <div className="w-full md:w-[40%] flex flex-col overflow-y-auto border-s border-stone-200 bg-stone-50">
        {listings.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-stone-400 text-sm p-8 text-center">
            {t("noResults")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-3">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                selected={selectedId === listing.id}
                onClick={() => handleSelectListing(listing.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
