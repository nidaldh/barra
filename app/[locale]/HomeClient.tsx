'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MapView } from '@/components/Map';
import ListingCard from '@/components/Map/ListingCard';
import Icon from '@/components/UI/Icon';
import type { ListingSummary } from '@/lib/listings/fetch';

type LayoutMode = 'split' | 'list' | 'grid';

interface HomeClientProps {
  listings: ListingSummary[];
}

export default function HomeClient({ listings }: HomeClientProps) {
  const t = useTranslations('Home');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [layout, setLayout] = useState<LayoutMode>('split');

  function handleSelectListing(id: string) {
    setSelectedId((prev) => (prev === id ? null : id));
  }

  const layoutBtn = (mode: LayoutMode, icon: 'map' | 'list' | 'grid') => (
    <button
      onClick={() => setLayout(mode)}
      className="p-1.5 rounded-md transition-colors"
      style={{
        background: layout === mode ? 'var(--sand-2)' : 'transparent',
        color: layout === mode ? 'var(--ink)' : 'var(--stone)',
      }}
      title={t(`view${mode.charAt(0).toUpperCase() + mode.slice(1)}` as Parameters<typeof t>[0])}
    >
      <Icon name={icon} size={16} />
    </button>
  );

  const ResultsHeader = () => (
    <div
      className="px-4 py-2.5 flex items-center justify-between sticky top-0 z-10"
      style={{ background: 'var(--cream)', borderBottom: '1px solid var(--line)' }}
    >
      <div>
        <div className="text-[10px] uppercase tracking-widest" style={{ fontFamily: 'var(--font-mono)', color: 'var(--stone)' }}>
          {t('results')}
        </div>
        <div className="font-bold text-base">
          <span className="num">{listings.length}</span> {t('results')}
        </div>
      </div>
      <div className="flex items-center gap-1">
        {layoutBtn('split', 'map')}
        {layoutBtn('list', 'list')}
        {layoutBtn('grid', 'grid')}
      </div>
    </div>
  );

  if (listings.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center py-20" style={{ color: 'var(--stone)' }}>
        <div className="text-center">
          <Icon name="search" size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">{t('noResults')}</p>
        </div>
      </div>
    );
  }

  if (layout === 'grid') {
    return (
      <div>
        <div className="px-4 py-2.5 flex items-center justify-between" style={{ borderBottom: '1px solid var(--line)' }}>
          <div className="font-bold"><span className="num">{listings.length}</span> {t('results')}</div>
          <div className="flex items-center gap-1">
            {layoutBtn('split', 'map')}
            {layoutBtn('list', 'list')}
            {layoutBtn('grid', 'grid')}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              selected={selectedId === listing.id}
              onClick={() => handleSelectListing(listing.id)}
              variant="photo"
            />
          ))}
        </div>
      </div>
    );
  }

  if (layout === 'list') {
    return (
      <div>
        <ResultsHeader />
        <div className="flex flex-col gap-3 p-4">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              selected={selectedId === listing.id}
              onClick={() => handleSelectListing(listing.id)}
              variant="info"
            />
          ))}
        </div>
      </div>
    );
  }

  // split layout (default)
  return (
    <div className="flex flex-col md:flex-row w-full" style={{ height: 'calc(100vh - 56px - 48px)' }}>
      {/* Map panel */}
      <div className="w-full md:w-[55%] h-[50vh] md:h-full">
        <MapView
          listings={listings}
          onSelectListing={handleSelectListing}
          selectedId={selectedId}
        />
      </div>

      {/* Listings panel */}
      <div className="w-full md:w-[45%] flex flex-col overflow-y-auto border-s" style={{ borderColor: 'var(--line)', background: 'var(--cream)' }}>
        <ResultsHeader />
        <div className="grid grid-cols-1 gap-3 p-4">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              selected={selectedId === listing.id}
              onClick={() => handleSelectListing(listing.id)}
              variant="photo"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
