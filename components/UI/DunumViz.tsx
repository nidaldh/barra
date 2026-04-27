import { useTranslations } from 'next-intl';

interface DunumVizProps {
  value: number;
  unit: 'dunum' | 'm2';
}

export default function DunumViz({ value, unit }: DunumVizProps) {
  const t = useTranslations('Listing');
  const dunumValue = unit === 'dunum' ? value : value / 1000;
  const pct = Math.min(1, dunumValue / 10);
  const sqSize = Math.round(Math.sqrt(pct) * 44);

  return (
    <div className="flex items-center gap-3">
      <div className="relative shrink-0" style={{ width: 56, height: 44, border: '1px solid var(--line-2)', borderRadius: 4, background: 'var(--sand)' }}>
        <div
          className="absolute bottom-0 start-0"
          style={{
            width: sqSize,
            height: sqSize,
            background: 'var(--olive-tint-2)',
            border: '1px solid var(--olive)',
            borderRadius: 2,
          }}
        />
        <div
          className="absolute -top-1.5 start-1.5 text-[8px] uppercase"
          style={{ fontFamily: 'var(--font-mono)', color: 'var(--stone)', background: 'var(--paper)', padding: '0 3px' }}
        >
          10 dnm
        </div>
      </div>
      <div className="flex flex-col">
        <span className="num text-base font-semibold" style={{ color: 'var(--ink)' }}>
          {value}{' '}
          <span className="text-xs font-normal" style={{ color: 'var(--stone)' }}>
            {unit === 'dunum' ? t('dunum') : t('m2')}
          </span>
        </span>
        <span className="text-[10px]" style={{ color: 'var(--stone)', fontFamily: 'var(--font-mono)' }}>
          {(dunumValue * 1000).toLocaleString()} m²
        </span>
      </div>
    </div>
  );
}
