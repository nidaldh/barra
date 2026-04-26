import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCurrentOwner } from "@/lib/auth/current-user";
import { createAdmin } from "@/lib/supabase/server";

export default async function DashboardHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const owner = (await getCurrentOwner())!;

  const admin = createAdmin();
  const { data: listingsRaw } = await admin
    .from("listings")
    .select("id, name, status, daily_price_jod, city, created_at")
    .eq("owner_id", owner.id)
    .order("created_at", { ascending: false });
  type Row = {
    id: string;
    name: string;
    status: string;
    daily_price_jod: number;
    city: string | null;
    created_at: string;
  };
  const listings = (listingsRaw ?? []) as unknown as Row[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("Dashboard.myListings")}</h1>
        <Link
          href="/dashboard/listings/new"
          className="rounded-md bg-emerald-600 px-3 py-2 text-sm text-white hover:bg-emerald-700"
        >
          {t("Dashboard.newListing")}
        </Link>
      </div>

      {listings.length === 0 ? (
        <p className="rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
          {t("Dashboard.noListings")}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {listings.map((l) => (
            <li
              key={l.id}
              className="rounded-lg border border-stone-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <Link
                    href={`/dashboard/listings/${l.id}/edit`}
                    className="font-semibold text-stone-900 hover:text-emerald-700"
                  >
                    {l.name}
                  </Link>
                  <p className="text-sm text-stone-500">
                    {l.city ?? "—"} · {l.daily_price_jod} {t("Common.currency")}/
                    {t("Listing.perDay").replace(/^.*\//, "")}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    l.status === "published"
                      ? "bg-emerald-100 text-emerald-800"
                      : l.status === "draft"
                        ? "bg-stone-100 text-stone-600"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {l.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
