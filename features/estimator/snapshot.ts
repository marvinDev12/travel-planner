import { z } from "zod";

import type { Estimate } from "./engine/types";
import { sourceUrl } from "./source-url";

const lineSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: z.enum(["stay", "food", "transport", "activities", "flight", "fee"]),
  tier: z.enum(["local", "mid", "popular"]).optional(),
  amount: z.number().int(),
  note: z.string(),
  unverified: z.boolean(),
  overridden: z.boolean(),
  sources: z.array(sourceUrl).optional(),
});

const estimateSchema = z.object({
  lines: z.array(lineSchema),
  total: z.number().int(),
  cheapest: z.number().int(),
  priciest: z.number().int(),
  nights: z.number().int(),
  days: z.number().int(),
});

/** Reads a stored snapshot back into an Estimate. Returns null if it does not match. */
export function parseSnapshot(value: unknown): Estimate | null {
  const parsed = estimateSchema.safeParse(value);
  return parsed.success ? (parsed.data as Estimate) : null;
}
