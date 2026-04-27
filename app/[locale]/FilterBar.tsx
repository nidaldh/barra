"use client";

import { useRouter, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface FilterBarProps {
  initialCity?: string;
  initialPriceMin?: string;
  initialPriceMax?: string;
  initialDateFrom?: string;
  initialDateTo?: string;
}

export default function FilterBar({
  initialCity = "",
  initialPriceMin = "",
  initialPriceMax = "",
  initialDateFrom = "",
  initialDateTo = "",
}: FilterBarProps) {
  const t = useTranslations("Home.filters");
  const router = useRouter();
  const pathname = usePathname();

  const [city, setCity] = useState(initialCity);
  const [priceMin, setPriceMin] = useState(initialPriceMin);
  const [priceMax, setPriceMax] = useState(initialPriceMax);
  const [dateFrom, setDateFrom] = useState(initialDateFrom);
  const [dateTo, setDateTo] = useState(initialDateTo);

  function applyFilters() {
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (priceMin) params.set("priceMin", priceMin);
    if (priceMax) params.set("priceMax", priceMax);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    const qs = params.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ""}`);
  }

  function resetFilters() {
    setCity("");
    setPriceMin("");
    setPriceMax("");
    setDateFrom("");
    setDateTo("");
    router.push(pathname);
  }

  return (
    <div className="bg-white border-b border-stone-200 px-4 py-3">
      <div className="mx-auto max-w-6xl flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1 min-w-[120px]">
          <label className="text-xs text-stone-500 font-medium">{t("city")}</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="border border-stone-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            placeholder={t("city")}
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[110px]">
          <label className="text-xs text-stone-500 font-medium">{t("priceMin")}</label>
          <input
            type="number"
            value={priceMin}
            onChange={(e) => setPriceMin(e.target.value)}
            className="border border-stone-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            min={0}
            placeholder="0"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[110px]">
          <label className="text-xs text-stone-500 font-medium">{t("priceMax")}</label>
          <input
            type="number"
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value)}
            className="border border-stone-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            min={0}
            placeholder="—"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[130px]">
          <label className="text-xs text-stone-500 font-medium">{t("dateFrom")}</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="border border-stone-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[130px]">
          <label className="text-xs text-stone-500 font-medium">{t("dateTo")}</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="border border-stone-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={applyFilters}
            className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm text-white hover:bg-emerald-700 font-medium"
          >
            {t("apply")}
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-md border border-stone-300 px-4 py-1.5 text-sm text-stone-700 hover:bg-stone-50 font-medium"
          >
            {t("reset")}
          </button>
        </div>
      </div>
    </div>
  );
}
