import { createAdmin } from "@/lib/supabase/server";

export interface ListingFilters {
  city?: string;
  priceMin?: number;
  priceMax?: number;
  dateFrom?: string; // ISO YYYY-MM-DD
  dateTo?: string;
}

export type ListingSummary = {
  id: string;
  name: string;
  daily_price_jod: number;
  city: string | null;
  pin_lat: number;
  pin_lng: number;
  amenities: string[];
  cover_photo_url: string | null;
};

export async function fetchPublishedListings(
  filters: ListingFilters,
): Promise<ListingSummary[]> {
  const supabase = createAdmin();

  let query = supabase
    .from("listings")
    .select(
      "id, name, daily_price_jod, city, pin_lat, pin_lng, amenities, listing_photos(storage_path, position)",
    )
    .eq("status", "published")
    .order("name");

  if (filters.city) {
    query = query.ilike("city", `%${filters.city}%`);
  }
  if (filters.priceMin !== undefined) {
    query = query.gte("daily_price_jod", filters.priceMin);
  }
  if (filters.priceMax !== undefined) {
    query = query.lte("daily_price_jod", filters.priceMax);
  }

  const { data, error } = await query;

  if (error) {
    console.error("fetchPublishedListings error:", error);
    return [];
  }

  if (!data) return [];

  // If date range filter is requested, fetch booked listing IDs and exclude them
  let bookedIds = new Set<string>();
  if (filters.dateFrom && filters.dateTo) {
    const { data: bookings } = await supabase
      .from("bookings")
      .select("listing_id")
      .eq("status", "approved")
      .lte("start_date", filters.dateTo)
      .gte("end_date", filters.dateFrom);

    if (bookings) {
      bookedIds = new Set(bookings.map((b: { listing_id: string }) => b.listing_id));
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

  return data
    .filter((listing: { id: string }) => !bookedIds.has(listing.id))
    .map(
      (listing: {
        id: string;
        name: string;
        daily_price_jod: number;
        city: string | null;
        pin_lat: number;
        pin_lng: number;
        amenities: string[] | null;
        listing_photos: { storage_path: string; position: number }[] | null;
      }) => {
        // Pick the photo with the lowest position
        const photos = listing.listing_photos ?? [];
        const sorted = [...photos].sort((a, b) => a.position - b.position);
        const cover = sorted[0] ?? null;
        const cover_photo_url = cover
          ? `${supabaseUrl}/storage/v1/object/public/listing-photos/${cover.storage_path}`
          : null;

        return {
          id: listing.id,
          name: listing.name,
          daily_price_jod: listing.daily_price_jod,
          city: listing.city,
          pin_lat: listing.pin_lat,
          pin_lng: listing.pin_lng,
          amenities: listing.amenities ?? [],
          cover_photo_url,
        };
      },
    );
}
