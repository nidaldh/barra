import { NextResponse } from "next/server";
import { issueOtp } from "@/lib/auth/otp";
import { sendWhatsApp } from "@/lib/whatsapp/client";
import { otpMessage } from "@/lib/whatsapp/templates";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { phone?: string; locale?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const phone = body.phone?.toString() ?? "";
  const locale = body.locale === "en" ? "en" : "ar";

  const issued = await issueOtp(phone);
  if (!issued.ok) {
    const status = issued.error === "too_many_attempts" ? 429 : 400;
    return NextResponse.json({ error: issued.error }, { status });
  }

  const sent = await sendWhatsApp(issued.phone, otpMessage(locale, issued.code));
  if (!sent.ok) {
    // Don't leak provider error to the client; log and report a generic failure
    console.error("[otp] whatsapp send failed", sent.error);
    return NextResponse.json({ error: "send_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
