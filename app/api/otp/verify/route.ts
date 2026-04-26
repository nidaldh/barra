import { NextResponse } from "next/server";
import { verifyOtp } from "@/lib/auth/otp";
import { setSession } from "@/lib/auth/session";
import { createAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * Verify a WhatsApp OTP. On success, we ensure a Supabase auth.users row and
 * a public.profiles row exist for this phone, then issue our HMAC-signed
 * session cookie pointing to the profile id.
 */
export async function POST(req: Request) {
  let body: { phone?: string; code?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const phone = body.phone?.toString() ?? "";
  const code = body.code?.toString() ?? "";

  const verified = await verifyOtp(phone, code);
  if (!verified.ok) {
    return NextResponse.json({ error: verified.error }, { status: 400 });
  }

  const admin = createAdmin();

  // Find existing profile for this phone
  const { data: existing, error: lookupErr } = await admin
    .from("profiles")
    .select("id")
    .eq("phone", verified.phone)
    .maybeSingle();
  if (lookupErr) {
    console.error("[otp/verify] profile lookup", lookupErr);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }

  let userId = existing?.id;
  if (!userId) {
    // Create the auth.users row first (phone-confirmed, no transport invoked)
    const created = await admin.auth.admin.createUser({
      phone: verified.phone,
      phone_confirm: true,
    });
    if (created.error || !created.data.user) {
      console.error("[otp/verify] createUser", created.error);
      return NextResponse.json({ error: "internal" }, { status: 500 });
    }
    userId = created.data.user.id;

    const { error: insertErr } = await admin
      .from("profiles")
      .insert({ id: userId, phone: verified.phone });
    if (insertErr) {
      console.error("[otp/verify] profile insert", insertErr);
      return NextResponse.json({ error: "internal" }, { status: 500 });
    }
  }

  await setSession(userId);
  return NextResponse.json({ ok: true });
}
