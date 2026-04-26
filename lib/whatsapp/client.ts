import "server-only";

/**
 * Minimal UltraMsg adapter. The whole app calls `sendWhatsApp(to, body)` so we
 * can swap providers later without touching call sites.
 *
 * UltraMsg API: https://docs.ultramsg.com/api/post/messages/chat
 *   POST https://api.ultramsg.com/{instance_id}/messages/chat
 *   body: token, to, body
 */

export type WhatsAppResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

const ENV = {
  instanceId: process.env.ULTRAMSG_INSTANCE_ID,
  token: process.env.ULTRAMSG_TOKEN,
};

function configured() {
  return Boolean(ENV.instanceId && ENV.token);
}

/**
 * Normalize a phone number to international format without "+".
 * UltraMsg expects e.g. "962790000000".
 */
export function normalizePhone(raw: string): string {
  const trimmed = raw.replace(/[^\d+]/g, "");
  if (trimmed.startsWith("+")) return trimmed.slice(1);
  if (trimmed.startsWith("00")) return trimmed.slice(2);
  // Default to Jordan country code for local numbers like "0790000000".
  if (trimmed.startsWith("0")) return "962" + trimmed.slice(1);
  return trimmed;
}

export async function sendWhatsApp(
  to: string,
  body: string,
): Promise<WhatsAppResult> {
  if (!configured()) {
    if (process.env.NODE_ENV !== "production") {
      // Dev fallback: log instead of sending so flows can be exercised
      // without UltraMsg credentials.
      console.log(
        "\n[whatsapp:dev] →",
        normalizePhone(to),
        "\n" + body + "\n",
      );
      return { ok: true };
    }
    return { ok: false, error: "WhatsApp not configured" };
  }

  const url = `https://api.ultramsg.com/${ENV.instanceId}/messages/chat`;
  const params = new URLSearchParams({
    token: ENV.token!,
    to: normalizePhone(to),
    body,
  });

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false, error: `UltraMsg HTTP ${res.status}` };
    }
    const data = (await res.json()) as { sent?: string; id?: string; error?: string };
    if (data.error) return { ok: false, error: data.error };
    return { ok: true, id: data.id };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
