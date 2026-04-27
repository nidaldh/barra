"use client";

import { useTranslations } from "next-intl";

const AMENITIES = [
  { key: "electricity", emoji: "⚡" },
  { key: "water", emoji: "💧" },
  { key: "bathroom", emoji: "🚻" },
  { key: "shade", emoji: "⛱️" },
  { key: "parking", emoji: "🅿️" },
  { key: "road_access", emoji: "🛣️" },
] as const;

interface AmenityPickerProps {
  value: string[];
  onChange: (v: string[]) => void;
}

export default function AmenityPicker({ value, onChange }: AmenityPickerProps) {
  const t = useTranslations("Amenities");

  function toggle(key: string) {
    if (value.includes(key)) {
      onChange(value.filter((k) => k !== key));
    } else {
      onChange([...value, key]);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {AMENITIES.map(({ key, emoji }) => {
        const selected = value.includes(key);
        return (
          <button
            key={key}
            type="button"
            onClick={() => toggle(key)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
              selected
                ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                : "border-stone-300 bg-white text-stone-600 hover:border-stone-400"
            }`}
          >
            <span>{emoji}</span>
            <span>{t(key as "electricity" | "water" | "bathroom" | "shade" | "parking" | "road_access")}</span>
          </button>
        );
      })}
    </div>
  );
}
