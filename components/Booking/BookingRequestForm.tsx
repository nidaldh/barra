"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

interface Props {
  listingId: string;
  listingName: string;
  locale: string;
}

export default function BookingRequestForm({ listingId, listingName, locale }: Props) {
  const t = useTranslations("Booking");
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    start_date: today,
    end_date: today,
    renter_name: "",
    renter_phone: "",
    note: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, listing_id: listingId }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === "dates_unavailable") {
          setError(t("errors.datesUnavailable"));
        } else {
          setError(t("errors.general" as any) ?? "Something went wrong.");
        }
        return;
      }
      setSubmitted(true);
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
        {t("success")}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-lg border border-stone-200 bg-white p-4">
      <h3 className="font-semibold">{t("request")}</h3>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs text-stone-500">{t("from")}</span>
          <input
            type="date"
            required
            min={today}
            value={form.start_date}
            onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
            className="mt-0.5 block w-full rounded border border-stone-300 px-2 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="text-xs text-stone-500">{t("to")}</span>
          <input
            type="date"
            required
            min={form.start_date}
            value={form.end_date}
            onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
            className="mt-0.5 block w-full rounded border border-stone-300 px-2 py-1.5 text-sm"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs text-stone-500">{t("name")}</span>
        <input
          type="text"
          required
          value={form.renter_name}
          onChange={(e) => setForm((f) => ({ ...f, renter_name: e.target.value }))}
          className="mt-0.5 block w-full rounded border border-stone-300 px-2 py-1.5 text-sm"
        />
      </label>

      <label className="block">
        <span className="text-xs text-stone-500">{t("phone")}</span>
        <input
          type="tel"
          required
          dir="ltr"
          placeholder="+962..."
          value={form.renter_phone}
          onChange={(e) => setForm((f) => ({ ...f, renter_phone: e.target.value }))}
          className="mt-0.5 block w-full rounded border border-stone-300 px-2 py-1.5 text-sm"
        />
      </label>

      <label className="block">
        <span className="text-xs text-stone-500">{t("note")}</span>
        <textarea
          rows={2}
          value={form.note}
          onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
          className="mt-0.5 block w-full rounded border border-stone-300 px-2 py-1.5 text-sm resize-none"
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-md bg-emerald-600 px-3 py-2 text-sm text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {busy ? "..." : t("submit")}
      </button>
    </form>
  );
}
