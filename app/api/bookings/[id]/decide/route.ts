import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth/session";
import { createAdmin } from "@/lib/supabase/server";
import { sendWhatsApp } from "@/lib/whatsapp/client";
import { approvedToRenter, rejectedToRenter } from "@/lib/whatsapp/templates";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await params;
  let body: { action?: string } = {};
  try { body = await req.json(); } catch { /* noop */ }
  const action = body.action;
  if (action !== "approve" && action !== "reject") {
    return NextResponse.json({ error: "invalid_action" }, { status: 400 });
  }

  const admin = createAdmin();

  const { data: booking } = await admin
    .from("bookings")
    .select("id, listing_id, renter_name, renter_phone, start_date, end_date, status, status_token")
    .eq("id", id)
    .maybeSingle() as { data: { id: string; listing_id: string; renter_name: string; renter_phone: string; start_date: string; end_date: string; status: string; status_token: string } | null };

  if (!booking) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (booking.status !== "requested") return NextResponse.json({ error: "already_decided" }, { status: 409 });

  const { data: listing } = await admin
    .from("listings")
    .select("id, name, owner_id")
    .eq("id", booking.listing_id)
    .maybeSingle() as { data: { id: string; name: string; owner_id: string } | null };

  if (!listing || listing.owner_id !== session.uid) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const newStatus = action === "approve" ? "approved" : "rejected";
  const { error: updateErr } = await admin
    .from("bookings")
    .update({ status: newStatus, decided_at: new Date().toISOString() })
    .eq("id", id);

  if (updateErr) {
    const msg = (updateErr as any)?.message ?? "";
    if (msg.includes("no_overlap_approved") || (updateErr as any)?.code === "23P01") {
      return NextResponse.json({ error: "dates_unavailable" }, { status: 409 });
    }
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }

  const { data: ownerProfile } = await admin
    .from("profiles")
    .select("phone")
    .eq("id", listing.owner_id)
    .maybeSingle() as { data: { phone: string } | null };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const statusUrl = `${appUrl}/ar/booking-status/${booking.status_token}`;

  const tmplArgs = {
    locale: "ar" as const,
    listingName: listing.name,
    startDate: booking.start_date,
    endDate: booking.end_date,
    statusUrl,
  };

  await sendWhatsApp(
    booking.renter_phone,
    action === "approve"
      ? approvedToRenter({ ...tmplArgs, ownerPhone: ownerProfile?.phone ?? null })
      : rejectedToRenter(tmplArgs),
  );

  return NextResponse.json({ ok: true });
}
