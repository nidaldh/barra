'use client';

import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, parseISO, isWithinInterval } from 'date-fns';
import { useTranslations } from 'next-intl';
import Icon from '@/components/UI/Icon';

interface Props {
  bookedRanges: Array<{ start_date: string; end_date: string }>;
}

function isBooked(date: Date, ranges: Props['bookedRanges']) {
  return ranges.some((r) =>
    isWithinInterval(date, { start: parseISO(r.start_date), end: parseISO(r.end_date) }),
  );
}

const DOW_AR = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
const DOW_EN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function AvailabilityCalendar({ bookedRanges }: Props) {
  const t = useTranslations('Calendar');
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const today = new Date();
  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const startWeekday = getDay(days[0]);

  return (
    <div className="rounded-lg p-3 select-none" style={{ background: 'var(--paper)', border: '1px solid var(--line)' }}>
      {/* Month nav */}
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => setMonth((m) => startOfMonth(new Date(m.getFullYear(), m.getMonth() - 1)))}
          className="w-7 h-7 rounded flex items-center justify-center"
          style={{ color: 'var(--stone)' }}
        >
          <Icon name="arrow-back" size={14} />
        </button>
        <span className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
          {format(month, 'MMMM yyyy')}
        </span>
        <button
          type="button"
          onClick={() => setMonth((m) => startOfMonth(new Date(m.getFullYear(), m.getMonth() + 1)))}
          className="w-7 h-7 rounded flex items-center justify-center"
          style={{ color: 'var(--stone)' }}
        >
          <Icon name="arrow-fwd" size={14} />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] uppercase mb-1" style={{ color: 'var(--stone-2)', fontFamily: 'var(--font-mono)' }}>
        {DOW_EN.map((d, i) => <div key={i}>{d}</div>)}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-0.5">
        {Array.from({ length: startWeekday }).map((_, i) => <div key={`pad-${i}`} />)}
        {days.map((day) => {
          const booked = isBooked(day, bookedRanges);
          const isToday = isSameDay(day, today);
          return (
            <div
              key={day.toISOString()}
              className={`aspect-square text-xs rounded num flex items-center justify-center ${booked ? 'line-through' : ''}`}
              style={{
                background: booked ? 'var(--sand-2)' : 'transparent',
                color: booked ? 'var(--stone-2)' : isToday ? 'var(--olive)' : 'var(--ink)',
                border: isToday && !booked ? '1px solid var(--olive)' : '1px solid transparent',
                fontWeight: isToday ? 600 : 400,
                cursor: booked ? 'not-allowed' : 'default',
              }}
            >
              {day.getDate()}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-2 text-[10px]" style={{ color: 'var(--stone)', fontFamily: 'var(--font-mono)' }}>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--sand-2)' }} />
          {t('booked')}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ border: '1px solid var(--olive)' }} />
          {t('today')}
        </span>
      </div>
    </div>
  );
}
