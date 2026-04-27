'use client';

import { useTranslations } from 'next-intl';
import Icon from './Icon';

type BookingStatus = 'requested' | 'approved' | 'rejected' | 'cancelled';
type PillVariant = 'soft' | 'ticker' | 'block';

interface StatusPillProps {
  status: BookingStatus;
  variant?: PillVariant;
  label?: string;
}

const colors: Record<BookingStatus, { bg: string; fg: string; dot: string }> = {
  requested: { bg: 'var(--clay-tint)',  fg: 'var(--clay-deep)', dot: 'var(--clay)' },
  approved:  { bg: 'var(--moss-tint)',  fg: 'oklch(0.35 0.13 145)', dot: 'var(--moss)' },
  rejected:  { bg: 'var(--sand-2)',     fg: 'var(--stone)',      dot: 'var(--stone-2)' },
  cancelled: { bg: 'var(--sand-2)',     fg: 'var(--stone-2)',    dot: 'var(--stone-2)' },
};

export default function StatusPill({ status, variant = 'soft', label }: StatusPillProps) {
  const t = useTranslations('Booking');
  const text = label ?? t(`status.${status}` as Parameters<typeof t>[0]);
  const c = colors[status] ?? colors.cancelled;

  if (variant === 'ticker') {
    return (
      <span
        className="inline-flex items-center gap-2 px-2 py-1 rounded-sm text-[11px] uppercase tracking-widest"
        style={{ fontFamily: 'var(--font-mono)', border: `1px solid ${c.fg}40`, color: c.fg, background: 'transparent' }}
      >
        <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: c.dot }} />
        {text}
      </span>
    );
  }

  if (variant === 'block') {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded"
        style={{ background: c.fg, color: '#fff' }}
      >
        {status === 'approved' && <Icon name="check" size={11} strokeWidth={2.5} />}
        {status === 'rejected' && <Icon name="x" size={11} strokeWidth={2.5} />}
        {text}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ background: c.bg, color: c.fg }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.dot }} />
      {text}
    </span>
  );
}
