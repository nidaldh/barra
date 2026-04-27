"use client";

import { useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { ListingSummary } from "@/lib/listings/fetch";

const ICON_BASE = "https://unpkg.com/leaflet@1.9.4/dist/images";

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

  const defaultIcon = useMemo(() => new L.Icon({
    iconUrl: `${ICON_BASE}/marker-icon.png`,
    iconRetinaUrl: `${ICON_BASE}/marker-icon-2x.png`,
    shadowUrl: `${ICON_BASE}/marker-shadow.png`,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  }), []);

  const selectedIcon = useMemo(() => new L.Icon({
    iconUrl: `${ICON_BASE}/marker-icon.png`,
    iconRetinaUrl: `${ICON_BASE}/marker-icon-2x.png`,
    shadowUrl: `${ICON_BASE}/marker-shadow.png`,
    iconSize: [30, 46],
    iconAnchor: [15, 46],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  }), []);

  return (
    <MapContainer
      center={center}
      zoom={8}
      style={{ width: "100%", height: "100%" }}
      scrollWheelZoom={true}
    >
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
      />
      {listings.map((listing) => (
        <Marker
          key={listing.id}
          position={[listing.pin_lat, listing.pin_lng]}
          icon={selectedId === listing.id ? selectedIcon : defaultIcon}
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
