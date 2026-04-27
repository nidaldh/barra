"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

interface Props {
  bookingId: string;
}

export default function DecideButtons({ bookingId }: Props) {
  const t = useTranslations("Dashboard");
  const router = useRouter();
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function decide(action: "approve" | "reject") {
    setErr(null);
    setBusy(action);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/decide`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error === "dates_unavailable" ? "التواريخ محجوزة بالفعل" : "حدث خطأ");
        return;
      }
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => decide("approve")}
        className="rounded bg-emerald-600 px-2.5 py-1 text-xs text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        {busy === "approve" ? "..." : t("approve")}
      </button>
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => decide("reject")}
        className="rounded bg-stone-200 px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-300 disabled:opacity-50"
      >
        {busy === "reject" ? "..." : t("reject")}
      </button>
      {err && <span className="text-xs text-red-600">{err}</span>}
    </div>
  );
}
