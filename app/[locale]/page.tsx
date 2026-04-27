import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { fetchPublishedListings } from "@/lib/listings/fetch";
import FilterBar from "./FilterBar";
import HomeClient from "./HomeClient";

export default async function HomePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const sp = await searchParams;

  function getString(
    val: string | string[] | undefined,
  ): string | undefined {
    if (!val) return undefined;
    return Array.isArray(val) ? val[0] : val;
  }

  const cityParam = getString(sp.city);
  const priceMinParam = getString(sp.priceMin);
  const priceMaxParam = getString(sp.priceMax);
  const dateFromParam = getString(sp.dateFrom);
  const dateToParam = getString(sp.dateTo);

  const listings = await fetchPublishedListings({
    city: cityParam,
    priceMin: priceMinParam ? parseFloat(priceMinParam) : undefined,
    priceMax: priceMaxParam ? parseFloat(priceMaxParam) : undefined,
    dateFrom: dateFromParam,
    dateTo: dateToParam,
  });

  return (
    <main className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white shrink-0">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl text-emerald-700">
            {t("App.name")}
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/login" className="text-stone-700 hover:text-stone-900">
              {t("Nav.login")}
            </Link>
            <Link
              href="/dashboard/listings/new"
              className="rounded-md bg-emerald-600 px-3 py-1.5 text-white hover:bg-emerald-700"
            >
              {t("Nav.listMyLand")}
            </Link>
          </nav>
        </div>
      </header>

      {/* Title + subtitle */}
      <div className="shrink-0 mx-auto max-w-6xl w-full px-4 pt-5 pb-2">
        <h1 className="text-2xl font-bold mb-1">{t("Home.title")}</h1>
        <p className="text-stone-600 text-sm">{t("Home.subtitle")}</p>
      </div>

      {/* Filter bar */}
      <div className="shrink-0">
        <FilterBar
          initialCity={cityParam ?? ""}
          initialPriceMin={priceMinParam ?? ""}
          initialPriceMax={priceMaxParam ?? ""}
          initialDateFrom={dateFromParam ?? ""}
          initialDateTo={dateToParam ?? ""}
        />
      </div>

      {/* Main split layout — fills remaining height */}
      <div className="flex-1 mx-auto max-w-6xl w-full overflow-hidden flex flex-col">
        <HomeClient listings={listings} />
      </div>
    </main>
  );
}
