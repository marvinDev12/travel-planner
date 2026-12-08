import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

/**
 * Uses the secret key, which bypasses RLS. Approved only for storing a validated
 * destination; do not use it for anything else.
 */
export function createAdminClient() {
  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const key = process.env["SUPABASE_SECRET_KEY"];
  if (!url || !key) throw new Error("Supabase admin access is not configured");
  return createClient<Database>(url, key, { auth: { persistSession: false } });
}
