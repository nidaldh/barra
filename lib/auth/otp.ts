import "server-only";

import crypto from "node:crypto";
import { createAdmin } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/whatsapp/client";

export const OTP_TTL_MINUTES = 10;
export const OTP_LENGTH = 6;
const MAX_RECENT_ATTEMPTS = 8;

function generateCode(): string {
  const n = crypto.randomInt(0, 10 ** OTP_LENGTH);
  return n.toString().padStart(OTP_LENGTH, "0");
}

function hash(phone: string, code: string): string {
  // SHA-256 of phone+code is fine for short-lived 6-digit codes; the
  // 10-minute expiry and rate limit do most of the work. Phone is bound
  // into the hash so a code stolen from one row can't be replayed against
  // another phone.
  return crypto.createHash("sha256").update(`${phone}:${code}`).digest("hex");
}

/**
 * Generate a code, store its hash, and return the plaintext code so the
 * caller can hand it to WhatsApp.
 */
export async function issueOtp(rawPhone: string): Promise<
  { ok: true; code: string; phone: string } | { ok: false; error: string }
> {
  const phone = normalizePhone(rawPhone);
  if (!/^\d{8,15}$/.test(phone)) {
    return { ok: false, error: "invalid_phone" };
  }

  const admin = createAdmin();

  // Throttle: count unconsumed OTPs created in the last 15 minutes
  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  const { count } = await admin
    .from("otp_codes")
    .select("id", { count: "exact", head: true })
    .eq("phone", phone)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_RECENT_ATTEMPTS) {
    return { ok: false, error: "too_many_attempts" };
  }

  const code = generateCode();
  const code_hash = hash(phone, code);
  const expires_at = new Date(Date.now() + OTP_TTL_MINUTES * 60_000).toISOString();

  const { error } = await admin.from("otp_codes").insert({
    phone,
    code_hash,
    expires_at,
  });
  if (error) return { ok: false, error: error.message };

  return { ok: true, code, phone };
}

/**
 * Verify a code. Returns the normalized phone on success. The matching row is
 * marked consumed so the same code cannot be reused.
 */
export async function verifyOtp(
  rawPhone: string,
  code: string,
): Promise<{ ok: true; phone: string } | { ok: false; error: string }> {
  const phone = normalizePhone(rawPhone);
  if (!/^\d{8,15}$/.test(phone)) return { ok: false, error: "invalid_phone" };
  if (!/^\d{6}$/.test(code)) return { ok: false, error: "invalid_code" };

  const admin = createAdmin();
  const code_hash = hash(phone, code);

  const { data, error } = await admin
    .from("otp_codes")
    .select("id, expires_at, consumed")
    .eq("phone", phone)
    .eq("code_hash", code_hash)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: "invalid_code" };
  if (data.consumed) return { ok: false, error: "invalid_code" };
  if (new Date(data.expires_at).getTime() < Date.now()) {
    return { ok: false, error: "invalid_code" };
  }

  await admin.from("otp_codes").update({ consumed: true }).eq("id", data.id);
  return { ok: true, phone };
}
