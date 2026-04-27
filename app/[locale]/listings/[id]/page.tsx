import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { createAdmin } from "@/lib/supabase/server";
import { getPhotoUrl } from "@/lib/storage/photo-url";
import { ListingMap } from "@/components/Map";
import AvailabilityCalendar from "@/components/Booking/AvailabilityCalendar";
import BookingRequestForm from "@/components/Booking/BookingRequestForm";
import { Link } from "@/i18n/navigation";

const AMENITY_ICONS: Record<string, string> = {
  electricity: "⚡",
  water: "💧",
  bathroom: "🚻",
  shade: "⛱️",
  parking: "🅿️",
  road_access: "🛣️",
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const admin = createAdmin();

  const { data: listing } = await admin
    .from("listings")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle() as { data: Record<string, any> | null };

  if (!listing) notFound();

  const { data: photos } = await admin
    .from("listing_photos")
    .select("id, storage_path, position")
    .eq("listing_id", id)
    .order("position") as { data: Array<{ id: string; storage_path: string; position: number }> | null };

  const { data: bookedRanges } = await admin
    .from("bookings")
    .select("start_date, end_date")
    .eq("listing_id", id)
    .eq("status", "approved") as { data: Array<{ start_date: string; end_date: string }> | null };

  const photoUrls = (photos ?? []).map((p) => getPhotoUrl(p.storage_path));

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <Link href="/" className="text-sm text-stone-500 hover:text-stone-700">
        ← {t("Common.back")}
      </Link>

      {/* Photo gallery */}
      {photoUrls.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto rounded-lg">
          {photoUrls.map((url, i) => (
            <img
              key={i}
              src={url}
              alt=""
              className="h-64 w-auto max-w-xs object-cover rounded-lg shrink-0"
            />
          ))}
        </div>
      ) : (
        <div className="h-48 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400">
          No photos
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">{listing.name}</h1>
        <p className="text-stone-500 text-sm mt-0.5">
          {listing.city ?? "—"} ·{" "}
          <span className="font-semibold text-emerald-700">
            {listing.daily_price_jod} {t("Common.currency")}/{t("Listing.perDay").replace(/^.*\//, "")}
          </span>
        </p>
        {(listing.area_value || listing.max_persons) && (
          <p className="text-stone-500 text-sm mt-0.5">
            {listing.area_value && `${listing.area_value} ${listing.area_unit === "dunum" ? t("Listing.dunum") : t("Listing.m2")}`}
            {listing.area_value && listing.max_persons && " · "}
            {listing.max_persons && `${t("Listing.maxPersons")}: ${listing.max_persons} ${t("Listing.persons")}`}
          </p>
        )}
      </div>

      {/* Amenities */}
      {listing.amenities?.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-stone-700 mb-2">{t("Listing.amenities")}</h2>
          <div className="flex flex-wrap gap-2">
            {(listing.amenities as string[]).map((a) => (
              <span key={a} className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-700">
                {AMENITY_ICONS[a] ?? ""} {t(`Amenities.${a as "electricity"}` as any)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Description */}
      {listing.description && (
        <div>
          <h2 className="text-sm font-semibold text-stone-700 mb-1">{t("Listing.description")}</h2>
          <p className="text-stone-600 text-sm whitespace-pre-wrap">{listing.description}</p>
        </div>
      )}

      {/* Rules */}
      {listing.rules && (
        <div>
          <h2 className="text-sm font-semibold text-stone-700 mb-1">{t("Listing.rules")}</h2>
          <p className="text-stone-600 text-sm whitespace-pre-wrap">{listing.rules}</p>
        </div>
      )}

      {/* Map */}
      <div>
        <h2 className="text-sm font-semibold text-stone-700 mb-2">{t("Listing.location")}</h2>
        <div className="rounded-lg overflow-hidden">
          <ListingMap
            pinLat={listing.pin_lat}
            pinLng={listing.pin_lng}
            boundaryPoints={listing.boundary_points}
          />
        </div>
      </div>

      {/* Availability calendar */}
      <div>
        <h2 className="text-sm font-semibold text-stone-700 mb-2">التوفر</h2>
        <AvailabilityCalendar bookedRanges={bookedRanges ?? []} />
      </div>

      {/* Booking form */}
      <BookingRequestForm
        listingId={listing.id}
        listingName={listing.name}
        locale={locale}
      />
    </main>
  );
}
