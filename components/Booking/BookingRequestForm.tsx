'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { differenceInDays, parseISO } from 'date-fns';
import Icon from '@/components/UI/Icon';
import Btn from '@/components/UI/Btn';
import PhoneInput from '@/components/UI/PhoneInput';

interface Props {
  listingId: string;
  listingName: string;
  locale: string;
  dailyPrice: number;
}

const inputStyle: React.CSSProperties = {
  background: 'var(--cream)',
  border: '1px solid var(--line-2)',
  borderRadius: 'var(--r-sm)',
  color: 'var(--ink)',
};

export default function BookingRequestForm({ listingId, listingName, locale, dailyPrice }: Props) {
  const t = useTranslations('Booking');
  const tL = useTranslations('Listing');
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    start_date: today,
    end_date: today,
    renter_name: '',
    renter_phone: '',
    note: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const startDate = parseISO(form.start_date);
  const endDate = parseISO(form.end_date);
  const days = differenceInDays(endDate, startDate) + 1;
  const totalPrice = days * dailyPrice;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, listing_id: listingId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error === 'dates_unavailable' ? t('errors.datesUnavailable') : t('errors.general'));
        return;
      }
      setSubmitted(true);
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl p-5 text-center space-y-3" style={{ background: 'var(--paper)', border: '1px solid var(--line-2)', boxShadow: 'var(--shadow-md)' }}>
        <div className="w-12 h-12 mx-auto rounded-full inline-flex items-center justify-center" style={{ background: 'var(--moss-tint)', color: 'var(--moss)' }}>
          <Icon name="check" size={24} strokeWidth={2.5} />
        </div>
        <p className="text-sm" style={{ color: 'var(--stone)' }}>{t('success')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-xl overflow-hidden" style={{ background: 'var(--paper)', border: '1px solid var(--line-2)', boxShadow: 'var(--shadow-md)' }}>
      <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--line)' }}>
        <h3 className="font-semibold" style={{ color: 'var(--ink)' }}>{t('request')}</h3>
      </div>

      <div className="p-4 space-y-3">
        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--ink-2)' }}>{t('from')}</span>
            <input
              type="date"
              required
              min={today}
              value={form.start_date}
              onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
              className="block w-full px-3 py-2 text-sm"
              style={inputStyle}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--ink-2)' }}>{t('to')}</span>
            <input
              type="date"
              required
              min={form.start_date}
              value={form.end_date}
              onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
              className="block w-full px-3 py-2 text-sm"
              style={inputStyle}
            />
          </label>
        </div>

        {/* Name */}
        <label className="block">
          <span className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--ink-2)' }}>{t('name')} <span style={{ color: 'var(--clay)' }}>*</span></span>
          <input
            type="text"
            required
            value={form.renter_name}
            onChange={(e) => setForm((f) => ({ ...f, renter_name: e.target.value }))}
            className="block w-full px-3 py-2 text-sm"
            style={inputStyle}
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--ink-2)' }}>{t('phone')} <span style={{ color: 'var(--clay)' }}>*</span></span>
          <PhoneInput
            required
            value={form.renter_phone}
            onChange={(val) => setForm((f) => ({ ...f, renter_phone: val }))}
          />
        </label>

        {/* Note */}
        <label className="block">
          <span className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--ink-2)' }}>{t('note')}</span>
          <textarea
            rows={2}
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            className="block w-full px-3 py-2 text-sm resize-none"
            style={inputStyle}
          />
        </label>

        {/* Price Breakdown */}
        {form.start_date && form.end_date && days > 0 && (
          <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--line)' }}>
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--stone)' }}>
                <span className="num">{dailyPrice}</span> {tL('perDayShort')} × <span className="num">{days}</span> {tL('days')}
              </span>
              <span className="num font-semibold">{totalPrice} {tL('perDayShort')}</span>
            </div>
            <div className="flex justify-between font-bold text-base" style={{ color: 'var(--ink)' }}>
              <span>{tL('total')}</span>
              <span className="num">{totalPrice} {tL('perDayShort')}</span>
            </div>
          </div>
        )}

        {error && <p className="text-sm" style={{ color: 'var(--clay-deep)' }}>{error}</p>}

        <Btn type="submit" variant="olive" size="lg" className="w-full" icon="whatsapp" loading={busy}>
          {t('submit')}
        </Btn>

        <p className="text-[11px] text-center" style={{ color: 'var(--stone)' }}>
          {tL('nothingCharged')}
        </p>
      </div>
    </form>
  );
}

