import { z } from "zod";

import type { DestinationData, TripInput } from "./engine/types";

const AIRPORTS = ["MNL", "CEB", "CRK", "DVO"] as const;
const TIERS = ["local", "mid", "popular"] as const;
const CATEGORIES = ["stay", "food", "transport", "activities"] as const;
const tier = z.enum(TIERS).catch("mid");
const MAX_TRAVELERS = 20;

export const destinationSlug = z.string().regex(/^[a-z0-9-]{2,60}$/);

const schema = z
  .object({
    dest: destinationSlug,
    from: z.enum(AIRPORTS),
    start: z.iso.date(),
    end: z.iso.date(),
    n: z.coerce.number().int().min(1).max(MAX_TRAVELERS),
    stay: tier,
    food: tier,
    transport: tier,
    activities: tier,
    opt: z.string().optional(),
  })
  .refine((v) => v.end > v.start);

type RawParams = Record<string, string | string[] | undefined>;

const OVERRIDE_PREFIX = "ov.";

// One query key per override ("ov.stay=25000") so a plain HTML form can add one without JavaScript.
function parseOverrides(params: Record<string, string | undefined>): Record<string, number> {
  const overrides: Record<string, number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (key.startsWith(OVERRIDE_PREFIX) && value !== undefined && /^\d{1,9}$/.test(value)) {
      overrides[key.slice(OVERRIDE_PREFIX.length)] = Number(value);
    }
  }
  return overrides;
}

const firstValues = (params: RawParams) =>
  Object.fromEntries(
    Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );

/** The destination a query string asks for, so its data can be loaded before parsing the rest. */
export function destinationId(params: RawParams): string | null {
  return destinationSlug.safeParse(firstValues(params)["dest"]).data ?? null;
}

/** Parses the /plan query string. Returns null for anything missing or invalid. */
export function parseTripParams(params: RawParams, data: DestinationData): TripInput | null {
  const first = firstValues(params);
  const parsed = schema.safeParse(first);
  if (!parsed.success || parsed.data.dest !== data.id) return null;
  const { dest, from, start, end, n, opt, ...tiers } = parsed.data;
  const optionalIds = new Set(data.fees.filter((fee) => fee.optional).map((fee) => fee.id));
  const overrides = parseOverrides(first);
  const switchedOff = (opt ?? "").split(",").filter((id) => optionalIds.has(id));
  return {
    destination: dest,
    from,
    startDate: start,
    endDate: end,
    travelers: n,
    tiers,
    optionalFees: Object.fromEntries(switchedOff.map((id) => [id, false])),
    overrides,
  };
}

export function toTripParams(input: TripInput): URLSearchParams {
  const params = new URLSearchParams({
    dest: input.destination,
    from: input.from,
    start: input.startDate,
    end: input.endDate,
    n: String(input.travelers),
  });
  for (const category of CATEGORIES) params.set(category, input.tiers[category]);
  const switchedOff = Object.keys(input.optionalFees).filter((id) => !input.optionalFees[id]);
  if (switchedOff.length > 0) params.set("opt", switchedOff.join(","));
  for (const [id, pesos] of Object.entries(input.overrides)) {
    params.set(OVERRIDE_PREFIX + id, String(pesos));
  }
  return params;
}

export const planHref = (input: TripInput) => `/plan?${toTripParams(input)}`;
