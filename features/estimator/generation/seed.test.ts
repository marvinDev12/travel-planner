import { readFile } from "node:fs/promises";

import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import type { Database, Json } from "@/lib/supabase/database.types";

// Loads the quality gate results into the database named by the env vars:
// RUN_SEED=1 NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SECRET_KEY=... pnpm vitest run features/estimator/generation/seed.test.ts
const output = z.object({
  ok: z.literal(true),
  countryCode: z.string().length(2),
  data: z.looseObject({ id: z.string(), name: z.string() }),
});

describe.skipIf(!process.env["RUN_SEED"])("seed", () => {
  it.each(["bali", "bangkok", "da-nang"])("upserts %s", async (slug) => {
    const url = z.url().parse(process.env["NEXT_PUBLIC_SUPABASE_URL"]);
    const key = z.string().min(1).parse(process.env["SUPABASE_SECRET_KEY"]);
    const file = await readFile(`gate-output/gpt-6.1-terra-${slug}.json`, "utf8");
    const { countryCode, data } = output.parse(JSON.parse(file));

    const { error } = await createClient<Database>(url, key, { auth: { persistSession: false } })
      .from("destinations")
      // Parsed from JSON above, so it is JSON.
      .upsert({ id: data.id, name: data.name, country_code: countryCode, data: data as NonNullable<Json> });
    expect(error).toBeNull();
  });
});
