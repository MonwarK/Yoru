import "server-only";

import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabaseEnv } from "./env";

/**
 * Supabase client acting as the signed-in Clerk user. Supabase verifies the
 * Clerk session token (third-party auth), so Row Level Security applies.
 * Signed-out requests run as `anon`.
 */
export async function createSupabaseServerClient() {
  const { getToken } = await auth();
  const { url, publishableKey } = supabaseEnv();
  return createClient<Database>(url, publishableKey, {
    accessToken: async () => (await getToken()) ?? null,
  });
}
