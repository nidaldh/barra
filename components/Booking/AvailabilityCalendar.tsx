"use client";

import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, parseISO, isWithinInterval } from "date-fns";

interface Props {
  bookedRanges: Array<{ start_date: string; end_date: string }>;
}

function isBooked(date: Date, ranges: Props["bookedRanges"]) {
  return ranges.some((r) =>
    isWithinInterval(date, { start: parseISO(r.start_date), end: parseISO(r.end_date) }),
  );
}

export default function AvailabilityCalendar({ bookedRanges }: Props) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const today = new Date();
  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const startWeekday = getDay(days[0]);

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4 select-none">
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => setMonth((m) => startOfMonth(new Date(m.getFullYear(), m.getMonth() - 1)))}
          className="px-2 py-1 rounded hover:bg-stone-100 text-stone-600"
        >
          ‹
        </button>
        <span className="font-medium text-sm">{format(month, "MMMM yyyy")}</span>
        <button
          type="button"
          onClick={() => setMonth((m) => startOfMonth(new Date(m.getFullYear(), m.getMonth() + 1)))}
          className="px-2 py-1 rounded hover:bg-stone-100 text-stone-600"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-xs text-center">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="py-1 font-medium text-stone-400">{d}</div>
        ))}
        {Array.from({ length: startWeekday }).map((_, i) => <div key={`pad-${i}`} />)}
        {days.map((day) => {
          const booked = isBooked(day, bookedRanges);
          const isToday = isSameDay(day, today);
          return (
            <div
              key={day.toISOString()}
              className={`py-1 rounded text-xs ${
                booked
                  ? "bg-red-100 text-red-600 line-through"
                  : isToday
                  ? "bg-emerald-100 text-emerald-700 font-semibold"
                  : "text-stone-700"
              }`}
            >
              {day.getDate()}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-3 text-xs text-stone-500">
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-red-100 inline-block" /> محجوز
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-emerald-100 inline-block" /> اليوم
        </span>
      </div>
    </div>
  );
}
