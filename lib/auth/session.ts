import "server-only";

import { cookies } from "next/headers";
import crypto from "node:crypto";

const COOKIE_NAME = "barra_session";
const TTL_DAYS = 30;

interface Payload {
  /** owner profile id (== auth.users.id when we use Supabase Auth, otherwise our own id) */
  uid: string;
  /** unix seconds */
  exp: number;
}

function secret(): string {
  const v = process.env.SESSION_SECRET;
  if (!v || v.length < 32) {
    throw new Error("SESSION_SECRET must be set (>=32 chars)");
  }
  return v;
}

function b64url(buf: Buffer | string): string {
  return Buffer.from(buf).toString("base64url");
}

function sign(payload: Payload): string {
  const body = b64url(JSON.stringify(payload));
  const sig = b64url(
    crypto.createHmac("sha256", secret()).update(body).digest(),
  );
  return `${body}.${sig}`;
}

function verify(token: string): Payload | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = b64url(
    crypto.createHmac("sha256", secret()).update(body).digest(),
  );
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  if (!crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString()) as Payload;
    if (typeof parsed.uid !== "string") return null;
    if (typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setSession(uid: string): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + TTL_DAYS * 24 * 60 * 60;
  const token = sign({ uid, exp });
  const c = await cookies();
  c.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_DAYS * 24 * 60 * 60,
  });
}

export async function clearSession(): Promise<void> {
  const c = await cookies();
  c.delete(COOKIE_NAME);
}

export async function readSession(): Promise<Payload | null> {
  const c = await cookies();
  const raw = c.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  return verify(raw);
}
