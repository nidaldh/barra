'use client';

import AmenityChip from '@/components/UI/AmenityChip';

const AMENITY_KEYS = ['electricity', 'water', 'bathroom', 'shade', 'parking', 'road_access'] as const;

interface AmenityPickerProps {
  value: string[];
  onChange: (v: string[]) => void;
}

export default function AmenityPicker({ value, onChange }: AmenityPickerProps) {
  function toggle(key: string) {
    if (value.includes(key)) {
      onChange(value.filter((k) => k !== key));
    } else {
      onChange([...value, key]);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {AMENITY_KEYS.map((key) => (
        <AmenityChip
          key={key}
          amenity={key}
          selected={value.includes(key)}
          onClick={() => toggle(key)}
        />
      ))}
    </div>
  );
}
