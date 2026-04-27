import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createAdmin } from "@/lib/supabase/server";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";

type Status = "requested" | "approved" | "rejected" | "cancelled";

const statusStyles: Record<Status, string> = {
  requested: "bg-amber-100 text-amber-800 border-amber-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-stone-100 text-stone-600 border-stone-200",
  cancelled: "bg-stone-100 text-stone-600 border-stone-200",
};

export default async function BookingStatusPage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  setRequestLocale(locale);

  const tStatus = await getTranslations("BookingStatus");
  const tBooking = await getTranslations("Booking");
  const tApp = await getTranslations("App");

  const admin = createAdmin();

  // 1. Load booking by status_token
  const { data: booking, error: bookingError } = await admin
    .from("bookings")
    .select("*")
    .eq("status_token", token)
    .single();

  if (bookingError || !booking) {
    notFound();
  }

  // 2. Load listing
  const { data: listing, error: listingError } = await admin
    .from("listings")
    .select("id, name, city, owner_id")
    .eq("id", booking.listing_id)
    .single();

  if (listingError || !listing) {
    notFound();
  }

  // 3. If approved, load owner phone
  let ownerPhone: string | null = null;
  if (booking.status === "approved") {
    const { data: profile } = await admin
      .from("profiles")
      .select("phone")
      .eq("id", listing.owner_id)
      .single();
    ownerPhone = profile?.phone ?? null;
  }

  const status = booking.status as Status;
  const dateLocale = locale === "ar" ? ar : enUS;

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), "d MMMM yyyy", { locale: dateLocale });
    } catch {
      return dateStr;
    }
  };

  return (
    <main className="flex-1 flex flex-col">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl text-emerald-700">
            {tApp("name")}
          </Link>
        </div>
      </header>

      {/* Content */}
      <section className="flex-1 mx-auto max-w-lg w-full px-4 py-10">
        <h1 className="text-2xl font-bold mb-6">{tStatus("title")}</h1>

        <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
          {/* Status badge */}
          <div className={`px-6 py-4 border-b ${statusStyles[status]}`}>
            <p className="text-xs font-medium uppercase tracking-wide mb-1">
              {tStatus("status")}
            </p>
            <p className="text-lg font-bold">
              {status === "approved" && "✅ "}
              {tBooking(`status.${status}`)}
            </p>
          </div>

          {/* Details */}
          <div className="px-6 py-5 space-y-4">
            {/* Land */}
            <div>
              <p className="text-xs text-stone-500 font-medium mb-0.5">
                {tStatus("land")}
              </p>
              <p className="font-semibold">
                {listing.name}
                {listing.city ? ` — ${listing.city}` : ""}
              </p>
            </div>

            {/* Renter name */}
            <div>
              <p className="text-xs text-stone-500 font-medium mb-0.5">
                {tBooking("name")}
              </p>
              <p className="font-semibold">{booking.renter_name}</p>
            </div>

            {/* Dates */}
            <div>
              <p className="text-xs text-stone-500 font-medium mb-0.5">
                {tStatus("dates")}
              </p>
              <p className="font-semibold">
                {formatDate(booking.start_date)} →{" "}
                {formatDate(booking.end_date)}
              </p>
            </div>

            {/* Request date */}
            <div>
              <p className="text-xs text-stone-500 font-medium mb-0.5">
                {tStatus("createdAt")}
              </p>
              <p className="text-stone-700">{formatDate(booking.created_at)}</p>
            </div>
          </div>

          {/* Actions */}
          {(status === "approved" ||
            status === "rejected" ||
            status === "requested") && (
            <div className="px-6 pb-6 pt-2 border-t border-stone-100 flex flex-col gap-3">
              {status === "approved" && ownerPhone && (
                <a
                  href={`https://wa.me/${ownerPhone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-white font-medium hover:bg-emerald-700 transition-colors"
                >
                  {tStatus("contactOwner")}
                </a>
              )}
              {(status === "rejected" || status === "requested") && (
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-stone-700 font-medium hover:bg-stone-50 transition-colors"
                >
                  {tStatus("browseOther")}
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
