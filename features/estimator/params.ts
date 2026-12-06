import { z } from "zod";

import { destinations } from "./data";
import type { TripInput } from "./engine/types";

const AIRPORTS = ["MNL", "CEB", "CRK", "DVO"] as const;
const MAX_TRAVELERS = 20;

const schema = z
  .object({
    dest: z.string().refine((id) => id in destinations),
    from: z.enum(AIRPORTS),
    start: z.iso.date(),
    end: z.iso.date(),
    n: z.coerce.number().int().min(1).max(MAX_TRAVELERS),
  })
  .refine((v) => v.end > v.start);

type RawParams = Record<string, string | string[] | undefined>;

/** Parses the /plan query string. Returns null for anything missing or invalid. */
export function parseTripParams(params: RawParams): TripInput | null {
  const first = Object.fromEntries(
    Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
  const parsed = schema.safeParse(first);
  if (!parsed.success) return null;
  const { dest, from, start, end, n } = parsed.data;
  return {
    destination: dest,
    from,
    startDate: start,
    endDate: end,
    travelers: n,
    tiers: { stay: "mid", food: "mid", transport: "mid", activities: "mid" },
    optionalFees: {},
  };
}

export function toTripParams(input: TripInput): URLSearchParams {
  return new URLSearchParams({
    dest: input.destination,
    from: input.from,
    start: input.startDate,
    end: input.endDate,
    n: String(input.travelers),
  });
}
