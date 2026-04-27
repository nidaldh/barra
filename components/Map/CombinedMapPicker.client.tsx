"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

if (typeof window !== "undefined") {
  (window as any).L = L;
  require("leaflet-draw");
}

import "leaflet-draw/dist/leaflet.draw.css";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

export const SATELLITE_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
export const SATELLITE_ATTR =
  "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community";

const ICON_BASE = "https://unpkg.com/leaflet@1.9.4/dist/images";

export interface LatLng {
  lat: number;
  lng: number;
}

interface Props {
  pin: LatLng | null;
  onPinChange: (p: LatLng) => void;
  boundary: LatLng[] | null;
  onBoundaryChange: (pts: LatLng[] | null) => void;
}

/* ── inner component lives inside MapContainer ── */
function Controllers({ pin, onPinChange, boundary, onBoundaryChange }: Props) {
  const map = useMapEvents({
    click(e) {
      // leaflet-draw consumes clicks during drawing — this fires only for normal clicks
      onPinChange({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });

  const drawnRef = useRef<L.FeatureGroup | null>(null);
  const controlRef = useRef<L.Control | null>(null);

  useEffect(() => {
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
    drawnRef.current = drawnItems;

    // Pre-populate existing polygon when editing
    if (boundary && boundary.length >= 3) {
      const poly = L.polygon(boundary.map((p) => [p.lat, p.lng] as [number, number]), {
        color: "#10b981",
        fillOpacity: 0.15,
      });
      drawnItems.addLayer(poly);
    }

    const drawControl = new (L.Control as any).Draw({
      position: "topright",
      draw: {
        polygon: {
          shapeOptions: { color: "#10b981", fillOpacity: 0.15 },
          allowIntersection: false,
        },
        polyline: false,
        rectangle: false,
        circle: false,
        circlemarker: false,
        marker: false,
      },
      edit: { featureGroup: drawnItems },
    });
    map.addControl(drawControl);
    controlRef.current = drawControl;

    function onCreated(e: any) {
      drawnItems.clearLayers();
      drawnItems.addLayer(e.layer);
      const lls = (e.layer.getLatLngs()[0] as L.LatLng[]).map((ll) => ({
        lat: ll.lat,
        lng: ll.lng,
      }));
      onBoundaryChange(lls);
    }
    function onDeleted() {
      onBoundaryChange(null);
    }
    function onEdited(e: any) {
      e.layers.eachLayer((layer: any) => {
        const lls = (layer.getLatLngs()[0] as L.LatLng[]).map((ll) => ({
          lat: ll.lat,
          lng: ll.lng,
        }));
        onBoundaryChange(lls);
      });
    }

    map.on(L.Draw.Event.CREATED, onCreated);
    map.on(L.Draw.Event.DELETED, onDeleted);
    map.on(L.Draw.Event.EDITED, onEdited);

    return () => {
      map.off(L.Draw.Event.CREATED, onCreated);
      map.off(L.Draw.Event.DELETED, onDeleted);
      map.off(L.Draw.Event.EDITED, onEdited);
      map.removeControl(drawControl);
      map.removeLayer(drawnItems);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  return null;
}

export default function CombinedMapPicker({ pin, onPinChange, boundary, onBoundaryChange }: Props) {
  const center: [number, number] = pin
    ? [pin.lat, pin.lng]
    : [31.95, 35.93]; // default: Jordan

  const icon = useMemo(
    () =>
      new L.Icon({
        iconUrl: `${ICON_BASE}/marker-icon.png`,
        iconRetinaUrl: `${ICON_BASE}/marker-icon-2x.png`,
        shadowUrl: `${ICON_BASE}/marker-shadow.png`,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      }),
    [],
  );

  return (
    <div className="space-y-2">
      <p className="text-xs text-stone-500">
        انقر على الخريطة لتحديد موقع الأرض · استخدم أداة الرسم (⬛) لرسم الحدود (اختياري)
      </p>
      <div className="rounded-lg overflow-hidden border border-stone-300" style={{ height: 420 }}>
        <MapContainer
          center={center}
          zoom={pin ? 15 : 8}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom
        >
          <TileLayer url={SATELLITE_URL} attribution={SATELLITE_ATTR} />
          <Controllers
            pin={pin}
            onPinChange={onPinChange}
            boundary={boundary}
            onBoundaryChange={onBoundaryChange}
          />
          {pin && <Marker position={[pin.lat, pin.lng]} icon={icon} />}
        </MapContainer>
      </div>
      {pin && (
        <p className="text-xs text-stone-400 font-mono" dir="ltr">
          📍 {pin.lat.toFixed(6)}, {pin.lng.toFixed(6)}
        </p>
      )}
    </div>
  );
}
