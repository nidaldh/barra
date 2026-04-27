'use client';

import { useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useRouter } from '@/i18n/navigation';
import type { ListingSummary } from '@/lib/listings/fetch';

interface MapViewProps {
  listings: ListingSummary[];
  onSelectListing: (id: string) => void;
  selectedId: string | null;
}

function createPricePin(price: number, selected: boolean): L.DivIcon {
  return new L.DivIcon({
    html: `<div class="price-pin${selected ? ' price-pin--selected' : ''}">${price}</div>`,
    className: '',
    iconAnchor: [32, 16],
    iconSize: [64, 32],
  });
}

export default function MapView({ listings, onSelectListing, selectedId }: MapViewProps) {
  const router = useRouter();
  const center: [number, number] = [31.95, 35.93];

  const icons = useMemo(() => {
    const map: Record<string, L.DivIcon> = {};
    listings.forEach((l) => {
      map[l.id] = createPricePin(l.daily_price_jod, selectedId === l.id);
    });
    return map;
  }, [listings, selectedId]);

  return (
    <MapContainer
      center={center}
      zoom={8}
      style={{ width: '100%', height: '100%' }}
      scrollWheelZoom={true}
    >
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri"
      />
      {listings.map((listing) => (
        <Marker
          key={listing.id}
          position={[listing.pin_lat, listing.pin_lng]}
          icon={icons[listing.id]}
          eventHandlers={{ click: () => onSelectListing(listing.id) }}
        >
          {selectedId === listing.id && (
            <Popup>
              <div className="p-2 min-w-[160px]">
                <div className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>{listing.name}</div>
                {listing.city && (
                  <div className="text-xs mt-0.5" style={{ color: 'var(--stone)' }}>{listing.city}</div>
                )}
                <div className="num text-sm font-bold mt-1" style={{ color: 'var(--olive)' }}>
                  {listing.daily_price_jod} JOD/day
                </div>
                <button
                  onClick={() => router.push(`/listings/${listing.id}`)}
                  className="mt-2 w-full rounded-md py-1 text-xs font-medium text-white"
                  style={{ background: 'var(--olive)' }}
                >
                  View →
                </button>
              </div>
            </Popup>
          )}
        </Marker>
      ))}
    </MapContainer>
  );
}
