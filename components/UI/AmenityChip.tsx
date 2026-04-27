'use client';

import { useTranslations } from 'next-intl';
import Icon, { type IconName } from './Icon';

interface AmenityChipProps {
  amenity: string;
  selected?: boolean;
  onClick?: () => void;
}

export default function AmenityChip({ amenity, selected, onClick }: AmenityChipProps) {
  const t = useTranslations('Amenities');
  const label = t(amenity as Parameters<typeof t>[0]);

  const style: React.CSSProperties = selected
    ? { background: 'var(--olive-tint)', border: '1px solid var(--olive)', color: 'var(--olive-deep)' }
    : { background: 'var(--sand)', border: '1px solid var(--line)', color: 'var(--ink-2)' };

  const Tag = onClick ? 'button' : 'span';

  return (
    <Tag
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs"
      style={style}
    >
      <Icon name={amenity as IconName} size={13} />
      {label}
    </Tag>
  );
}
