"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { ListingSummary } from "@/lib/listings/fetch";

// Leaflet icon fix
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)
  ._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const selectedIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [30, 46],
  iconAnchor: [15, 46],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
  className: "selected-marker",
});

interface MapViewProps {
  listings: ListingSummary[];
  onSelectListing: (id: string) => void;
  selectedId: string | null;
}

export default function MapView({
  listings,
  onSelectListing,
  selectedId,
}: MapViewProps) {
  const center: [number, number] = [31.95, 35.93];

  return (
    <MapContainer
      center={center}
      zoom={8}
      style={{ width: "100%", height: "100%" }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {listings.map((listing) => (
        <Marker
          key={listing.id}
          position={[listing.pin_lat, listing.pin_lng]}
          icon={selectedId === listing.id ? selectedIcon : undefined}
          eventHandlers={{
            click: () => onSelectListing(listing.id),
          }}
        >
          {selectedId === listing.id && (
            <Popup>
              <div className="text-sm font-medium">{listing.name}</div>
              <div className="text-sm text-stone-600">
                {listing.daily_price_jod} JOD/day
              </div>
            </Popup>
          )}
        </Marker>
      ))}
    </MapContainer>
  );
}
