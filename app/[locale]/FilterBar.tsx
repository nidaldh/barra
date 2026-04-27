'use client';

import { useRouter, usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import Icon from '@/components/UI/Icon';

interface FilterBarProps {
  initialCity?: string;
  initialPriceMin?: string;
  initialPriceMax?: string;
  initialDateFrom?: string;
  initialDateTo?: string;
}

export default function FilterBar({
  initialCity = '',
  initialPriceMin = '',
  initialPriceMax = '',
  initialDateFrom = '',
  initialDateTo = '',
}: FilterBarProps) {
  const t = useTranslations('Home.filters');
  const router = useRouter();
  const pathname = usePathname();

  const [city, setCity] = useState(initialCity);
  const [priceMin, setPriceMin] = useState(initialPriceMin);
  const [priceMax, setPriceMax] = useState(initialPriceMax);
  const [dateFrom, setDateFrom] = useState(initialDateFrom);
  const [dateTo, setDateTo] = useState(initialDateTo);

  const hasFilters = city || priceMin || priceMax || dateFrom || dateTo;

  function applyFilters() {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (priceMin) params.set('priceMin', priceMin);
    if (priceMax) params.set('priceMax', priceMax);
    if (dateFrom) params.set('dateFrom', dateFrom);
    if (dateTo) params.set('dateTo', dateTo);
    const qs = params.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ''}`);
  }

  function resetFilters() {
    setCity(''); setPriceMin(''); setPriceMax(''); setDateFrom(''); setDateTo('');
    router.push(pathname);
  }

  const chipBase = 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors';
  const chipActive: React.CSSProperties = { background: 'var(--ink)', color: 'var(--paper)', border: '1px solid var(--ink)' };
  const chipIdle: React.CSSProperties  = { background: 'var(--paper)', color: 'var(--ink-2)', border: '1px solid var(--line-2)' };

  return (
    <div
      className="sticky top-14 z-30 border-b"
      style={{ background: 'var(--paper)', borderColor: 'var(--line)' }}
    >
      <div className="mx-auto max-w-[1400px] px-5 h-12 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {/* City search */}
        <div className="relative flex-shrink-0">
          <Icon name="search" size={13} className="absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" style={{ color: 'var(--stone)' } as React.CSSProperties} />
          <input
            value={city}
            onChange={(e) => { setCity(e.target.value); }}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            placeholder="عجلون، جرش..."
            className="ps-8 pe-3 py-1.5 rounded-full text-xs w-36"
            style={{ background: 'var(--sand)', border: '1px solid var(--line)', color: 'var(--ink)' }}
          />
        </div>

        {/* Dates chip */}
        <div className="relative group">
          <button className={chipBase} style={dateFrom || dateTo ? chipActive : chipIdle}>
            <Icon name="calendar" size={13} />
            <span style={{ color: 'inherit', opacity: 0.7 }}>{t('dates')}</span>
            {(dateFrom || dateTo) && (
              <span className="font-semibold num">{dateFrom}{dateTo && `→${dateTo}`}</span>
            )}
          </button>
          {/* Popover */}
          <div className="hidden group-focus-within:flex absolute top-full mt-1 start-0 z-50 flex-col gap-2 p-3 rounded-lg shadow-[var(--shadow-md)]"
            style={{ background: 'var(--paper)', border: '1px solid var(--line)', minWidth: 240 }}>
            <label className="text-xs" style={{ color: 'var(--stone)' }}>{t('dateFrom')}</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-2 py-1.5 rounded-md text-xs"
              style={{ background: 'var(--sand)', border: '1px solid var(--line-2)' }} />
            <label className="text-xs" style={{ color: 'var(--stone)' }}>{t('dateTo')}</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-2 py-1.5 rounded-md text-xs"
              style={{ background: 'var(--sand)', border: '1px solid var(--line-2)' }} />
            <button onClick={applyFilters}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-white"
              style={{ background: 'var(--olive)' }}>
              {t('apply')}
            </button>
          </div>
        </div>

        {/* Price chip */}
        <div className="relative group">
          <button className={chipBase} style={priceMin || priceMax ? chipActive : chipIdle}>
            <Icon name="dunum" size={13} />
            <span style={{ color: 'inherit', opacity: 0.7 }}>{t('price')}</span>
            {(priceMin || priceMax) && (
              <span className="font-semibold num">{priceMin || '0'}–{priceMax || '∞'}</span>
            )}
          </button>
          <div className="hidden group-focus-within:flex absolute top-full mt-1 start-0 z-50 flex-col gap-2 p-3 rounded-lg shadow-[var(--shadow-md)]"
            style={{ background: 'var(--paper)', border: '1px solid var(--line)', minWidth: 200 }}>
            <label className="text-xs" style={{ color: 'var(--stone)' }}>{t('priceMin')}</label>
            <input type="number" value={priceMin} min={0} onChange={(e) => setPriceMin(e.target.value)}
              className="w-full px-2 py-1.5 rounded-md text-xs num"
              style={{ background: 'var(--sand)', border: '1px solid var(--line-2)' }} />
            <label className="text-xs" style={{ color: 'var(--stone)' }}>{t('priceMax')}</label>
            <input type="number" value={priceMax} min={0} onChange={(e) => setPriceMax(e.target.value)}
              className="w-full px-2 py-1.5 rounded-md text-xs num"
              style={{ background: 'var(--sand)', border: '1px solid var(--line-2)' }} />
            <button onClick={applyFilters}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-white"
              style={{ background: 'var(--olive)' }}>
              {t('apply')}
            </button>
          </div>
        </div>

        {/* Reset */}
        {hasFilters && (
          <button onClick={resetFilters} className="text-xs px-2 py-1.5" style={{ color: 'var(--stone)' }}>
            {t('reset')}
          </button>
        )}
      </div>
    </div>
  );
}
