import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabaseEnv, supabaseServiceRoleKey } from "./env";

/**
 * Service-role client. Bypasses Row Level Security, so use it only for
 * server-owned writes (the `anime` metadata cache) and narrow lookups such as
 * handle availability. Never act on behalf of a user with it.
 */
export function createSupabaseAdminClient() {
  const { url } = supabaseEnv();
  return createClient<Database>(url, supabaseServiceRoleKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
