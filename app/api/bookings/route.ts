import { NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase/server";
import { sendWhatsApp } from "@/lib/whatsapp/client";
import { newRequestToOwner, requestSentToRenter } from "@/lib/whatsapp/templates";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: Record<string, string> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { listing_id, start_date, end_date, renter_name, renter_phone, note } = body;
  if (!listing_id || !start_date || !end_date || !renter_name || !renter_phone) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (start_date > end_date) {
    return NextResponse.json({ error: "invalid_dates" }, { status: 400 });
  }

  const admin = createAdmin();

  // Verify listing is published
  const { data: listing } = await admin
    .from("listings")
    .select("id, name, owner_id")
    .eq("id", listing_id)
    .eq("status", "published")
    .maybeSingle() as { data: { id: string; name: string; owner_id: string } | null };

  if (!listing) {
    return NextResponse.json({ error: "listing_not_found" }, { status: 404 });
  }

  // Insert booking
  const { data: booking, error: insertErr } = await admin
    .from("bookings")
    .insert({ listing_id, start_date, end_date, renter_name, renter_phone, note: note || null })
    .select("id, status_token")
    .single() as { data: { id: string; status_token: string } | null; error: unknown };

  if (insertErr || !booking) {
    const msg = (insertErr as any)?.message ?? "";
    if (msg.includes("no_overlap_approved") || (insertErr as any)?.code === "23P01") {
      return NextResponse.json({ error: "dates_unavailable" }, { status: 409 });
    }
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }

  // Get owner phone
  const { data: ownerProfile } = await admin
    .from("profiles")
    .select("phone")
    .eq("id", listing.owner_id)
    .maybeSingle() as { data: { phone: string } | null };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const dashboardUrl = `${appUrl}/ar/dashboard/bookings`;
  const statusUrl = `${appUrl}/ar/booking-status/${booking.status_token}`;

  if (ownerProfile?.phone) {
    await sendWhatsApp(
      ownerProfile.phone,
      newRequestToOwner({
        locale: "ar",
        listingName: listing.name,
        startDate: start_date,
        endDate: end_date,
        renterName: renter_name,
        renterPhone: renter_phone,
        note: note || null,
        dashboardUrl,
      }),
    );
  }

  await sendWhatsApp(
    renter_phone,
    requestSentToRenter({
      locale: "ar",
      listingName: listing.name,
      startDate: start_date,
      endDate: end_date,
      statusUrl,
    }),
  );

  return NextResponse.json({ ok: true });
}
