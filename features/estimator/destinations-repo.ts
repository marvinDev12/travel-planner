import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

import type { Database } from "@/lib/supabase/database.types";

import { withEntryFees } from "./entry-fees";
import { destinationSlug } from "./params";
import { sourceUrl } from "./source-url";

const amount = z.number().int().positive();
const evidence = {
  lastVerified: z.string().nullable(),
  sources: z.array(sourceUrl).default([]),
};

// Stored JSON is checked again on the way out; the engine and the pages trust this shape.
const dataSchema = z.object({
  id: destinationSlug,
  name: z.string().min(1),
  airport: z.string(),
  currency: z.string().length(3),
  prices: z
    .array(
      z.object({
        category: z.enum(["stay", "food", "transport", "activities"]),
        tier: z.enum(["local", "mid", "popular"]),
        amount,
        unit: z.enum(["per_room_night", "per_person_day"]),
        note: z.string(),
        ...evidence,
      }),
    )
    .length(12),
  fees: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      amount,
      currency: z.string().length(3),
      unit: z.enum(["per_person", "per_trip"]),
      optional: z.boolean(),
      note: z.string(),
      ...evidence,
    }),
  ),
  flights: z
    .array(
      z.object({
        from: z.enum(["MNL", "CEB", "CRK", "DVO"]),
        month: z.number().int().min(1).max(12),
        low: amount,
        high: amount,
        ...evidence,
      }),
    )
    .length(48),
});

// Public data read with the publishable key and no cookies, so the result can be cached.
function publicClient() {
  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const key = process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Supabase is not configured");
  return createClient<Database>(url, key, { auth: { persistSession: false } });
}

// Both cached readers throw on failure so a failed lookup is never cached.
async function fetchDestination(id: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations");

  const { data: row, error } = await publicClient()
    .from("destinations")
    .select("country_code, data")
    .eq("id", id)
    .maybeSingle();
  if (error || !row) throw new Error(`Destination ${id} is not available`);
  const data = dataSchema.parse(row.data);
  if (data.id !== id) throw new Error(`Destination ${id} has mismatched data`);
  return withEntryFees(data, row.country_code);
}

async function fetchList() {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations");

  const { data, error } = await publicClient().from("destinations").select("id, name").order("name");
  if (error) throw new Error(`Could not list destinations: ${error.message}`);
  return data;
}

export async function getDestination(id: string) {
  if (!destinationSlug.safeParse(id).success) return null;
  try {
    return await fetchDestination(id);
  } catch {
    return null;
  }
}

export async function listDestinations(): Promise<{ id: string; name: string }[]> {
  try {
    return await fetchList();
  } catch {
    return [];
  }
}
