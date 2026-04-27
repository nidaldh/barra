import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createClient as createPlainClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client that reads/writes the user session via Next.js
 * cookies. Use this from server components, server actions, and route handlers
 * when the request should run as the logged-in user (RLS applies).
 */
export async function createServer() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(toSet) {
          try {
            for (const { name, value, options } of toSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // setAll() called from a server component - safe to ignore;
            // middleware refreshes the session on subsequent requests.
          }
        },
      },
    },
  );
}

/**
 * Service-role client for privileged server-only operations (OTP table,
 * issuing sessions, reading bookings by status_token, sending WhatsApp via
 * server-side adapters). NEVER import this from a client component or expose
 * the service-role key to the browser.
 */
export function createAdmin() {
  return createPlainClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}
