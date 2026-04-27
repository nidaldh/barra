"use client";

import { MapContainer, TileLayer, Marker, Polygon } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default icon paths in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface Props {
  pinLat: number;
  pinLng: number;
  boundaryPoints?: Array<{ lat: number; lng: number }> | null;
}

export default function ListingMapClient({ pinLat, pinLng, boundaryPoints }: Props) {
  const hasPolygon = boundaryPoints && boundaryPoints.length >= 3;
  const polygonPositions = hasPolygon
    ? (boundaryPoints!.map((p) => [p.lat, p.lng]) as [number, number][])
    : [];

  return (
    <MapContainer
      center={[pinLat, pinLng]}
      zoom={14}
      style={{ height: "300px", width: "100%" }}
      scrollWheelZoom={false}
    >
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS"
      />
      <Marker position={[pinLat, pinLng]} />
      {hasPolygon && (
        <Polygon positions={polygonPositions} pathOptions={{ color: "#059669", fillOpacity: 0.15 }} />
      )}
    </MapContainer>
  );
}
