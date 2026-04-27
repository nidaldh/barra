import { setRequestLocale, getTranslations } from "next-intl/server";
import { getCurrentOwner } from "@/lib/auth/current-user";
import { createAdmin } from "@/lib/supabase/server";
import DecideButtons from "@/components/Dashboard/DecideButtons";

type Booking = {
  id: string;
  renter_name: string;
  renter_phone: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
  listing_name: string;
};

export default async function BookingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const owner = (await getCurrentOwner())!;
  const admin = createAdmin();

  // Get all listing ids for this owner
  const { data: ownerListings } = await admin
    .from("listings")
    .select("id, name")
    .eq("owner_id", owner.id) as { data: Array<{ id: string; name: string }> | null };

  const listingIds = (ownerListings ?? []).map((l) => l.id);
  const listingNameMap = Object.fromEntries((ownerListings ?? []).map((l) => [l.id, l.name]));

  let bookings: Booking[] = [];
  if (listingIds.length > 0) {
    const { data } = await admin
      .from("bookings")
      .select("id, listing_id, renter_name, renter_phone, start_date, end_date, status, created_at")
      .in("listing_id", listingIds)
      .order("created_at", { ascending: false }) as { data: Array<{
        id: string; listing_id: string; renter_name: string; renter_phone: string;
        start_date: string; end_date: string; status: string; created_at: string;
      }> | null };
    bookings = (data ?? []).map((b) => ({
      ...b,
      listing_name: listingNameMap[b.listing_id] ?? "—",
    }));
  }

  const statusColor: Record<string, string> = {
    requested: "bg-amber-100 text-amber-800",
    approved: "bg-emerald-100 text-emerald-800",
    rejected: "bg-stone-100 text-stone-600",
    cancelled: "bg-stone-100 text-stone-400",
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("Dashboard.incomingRequests")}</h1>
      {bookings.length === 0 ? (
        <p className="rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
          {t("Dashboard.noRequests")}
        </p>
      ) : (
        <ul className="space-y-2">
          {bookings.map((b) => (
            <li key={b.id} className="rounded-lg border border-stone-200 bg-white p-4">
              <div className="flex flex-wrap items-start gap-3 justify-between">
                <div className="space-y-0.5">
                  <p className="font-medium">{b.listing_name}</p>
                  <p className="text-sm text-stone-600">
                    {b.renter_name} · <span dir="ltr">{b.renter_phone}</span>
                  </p>
                  <p className="text-xs text-stone-400">
                    <span dir="ltr">{b.start_date} → {b.end_date}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${statusColor[b.status] ?? "bg-stone-100"}`}>
                    {t(`Booking.status.${b.status as "requested"}` as any)}
                  </span>
                  {b.status === "requested" && <DecideButtons bookingId={b.id} />}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
