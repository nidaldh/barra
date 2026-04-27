'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import Btn from '@/components/UI/Btn';
import Icon from '@/components/UI/Icon';

interface Props {
  bookingId: string;
}

export default function DecideButtons({ bookingId }: Props) {
  const t = useTranslations('Dashboard');
  const router = useRouter();
  const [busy, setBusy] = useState<'approve' | 'reject' | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function decide(action: 'approve' | 'reject') {
    setErr(null);
    setBusy(action);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/decide`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error === 'dates_unavailable' ? t('errors.datesConflict') : t('errors.general'));
        return;
      }
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Btn
        variant="success"
        size="sm"
        icon="check"
        disabled={busy !== null}
        loading={busy === 'approve'}
        onClick={() => decide('approve')}
      >
        {t('approve')}
      </Btn>
      <Btn
        variant="danger"
        size="sm"
        disabled={busy !== null}
        loading={busy === 'reject'}
        onClick={() => decide('reject')}
      >
        {t('reject')}
      </Btn>
      {err && <span className="text-xs" style={{ color: 'var(--clay-deep)' }}>{err}</span>}
    </div>
  );
}
