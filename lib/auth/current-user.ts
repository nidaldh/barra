import "server-only";

import { readSession } from "./session";
import { createAdmin } from "@/lib/supabase/server";

export interface CurrentOwner {
  id: string;
  phone: string;
  full_name: string | null;
}

/**
 * Read the session cookie and return the matching profile row, or null.
 * Server-only — the service-role client is used so RLS does not need to be
 * configured for our custom session.
 */
export async function getCurrentOwner(): Promise<CurrentOwner | null> {
  const session = await readSession();
  if (!session) return null;
  const admin = createAdmin();
  const { data, error } = await admin
    .from("profiles")
    .select("id, phone, full_name")
    .eq("id", session.uid)
    .maybeSingle();
  if (error || !data) return null;
  return data;
}
