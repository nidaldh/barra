"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

if (typeof window !== "undefined") {
  (window as any).L = L;
  require("leaflet-draw");
}

import "leaflet-draw/dist/leaflet.draw.css";

// Leaflet icon fix
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface LatLng {
  lat: number;
  lng: number;
}

interface PolygonDrawProps {
  value: LatLng[] | null;
  onChange: (points: LatLng[]) => void;
  center?: LatLng;
}

export default function PolygonDraw({ value, onChange, center }: PolygonDrawProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const drawnItemsRef = useRef<L.FeatureGroup | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const mapCenter: [number, number] = center
      ? [center.lat, center.lng]
      : [31.95, 35.93];

    const map = L.map(mapRef.current, {
      center: mapCenter,
      zoom: center ? 13 : 8,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
    drawnItemsRef.current = drawnItems;

    // If there's an existing value, render it
    if (value && value.length > 0) {
      const latlngs = value.map((p) => L.latLng(p.lat, p.lng));
      const polygon = L.polygon(latlngs);
      drawnItems.addLayer(polygon);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const drawControl = new (L.Control as any).Draw({
      draw: {
        polygon: true,
        polyline: false,
        rectangle: false,
        circle: false,
        circlemarker: false,
        marker: false,
      },
      edit: {
        featureGroup: drawnItems,
      },
    });
    map.addControl(drawControl);

    map.on(L.Draw.Event.CREATED, (e) => {
      const layer = (e as any).layer as L.Polygon;
      drawnItems.clearLayers();
      drawnItems.addLayer(layer);
      const latlngs = (layer.getLatLngs()[0] as L.LatLng[]).map((ll) => ({
        lat: ll.lat,
        lng: ll.lng,
      }));
      onChange(latlngs);
    });

    map.on(L.Draw.Event.EDITED, () => {
      const layers: LatLng[] = [];
      drawnItems.eachLayer((layer) => {
        const polygon = layer as L.Polygon;
        const lls = (polygon.getLatLngs()[0] as L.LatLng[]).map((ll) => ({
          lat: ll.lat,
          lng: ll.lng,
        }));
        layers.push(...lls);
      });
      onChange(layers);
    });

    map.on(L.Draw.Event.DELETED, () => {
      onChange([]);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={mapRef}
      style={{ height: "320px", width: "100%" }}
      className="rounded-lg border border-stone-200"
    />
  );
}
