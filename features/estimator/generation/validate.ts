import { z } from "zod";

import type { DestinationData } from "../engine/types";

const AIRPORTS = ["MNL", "CEB", "CRK", "DVO"] as const;
const TIERS = ["local", "mid", "popular"] as const;
const CATEGORIES = ["stay", "food", "transport", "activities"] as const;
// The only fees the model may set; we fix their units. Entry fees come from our own list.
const FEES = new Map([
  ["airport-transfer", { unit: "per_trip", optional: false }],
  ["atm-card-fees", { unit: "per_trip", optional: false }],
  ["esim", { unit: "per_person", optional: true }],
] as const);

// Plain types only: this schema is also sent to OpenAI, whose strict mode rejects most keywords.
const sources = z.array(z.string());

export const generatedSchema = z.object({
  verdict: z.enum(["ok", "not_a_place", "country", "domestic"]),
  name: z.string(),
  countryCode: z.string(),
  airport: z.string(),
  currency: z.string(),
  prices: z.array(
    z.object({
      category: z.enum(CATEGORIES),
      tier: z.enum(TIERS),
      amount: z.number(),
      note: z.string(),
      sources,
    }),
  ),
  fees: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      amount: z.number(),
      currency: z.string(),
      unit: z.enum(["per_person", "per_trip"]),
      optional: z.boolean(),
      note: z.string(),
      sources,
    }),
  ),
  flights: z.array(
    z.object({ from: z.enum(AIRPORTS), low: z.number(), high: z.number(), sources }),
  ),
});

type Generated = z.infer<typeof generatedSchema>;
export type Verdict = Exclude<Generated["verdict"], "ok">;

export interface ValidationContext {
  /** URLs the web search actually returned. */
  seenUrls: ReadonlySet<string>;
  /** Currencies the rate source can convert. */
  currencies: ReadonlySet<string>;
}

export type Validation =
  | { ok: true; countryCode: string; data: DestinationData }
  | { ok: false; reason: "rejected"; verdict: Verdict }
  | { ok: false; reason: "invalid"; errors: string[] };

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replaceAll("đ", "d")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Comparable form of a web URL, or null for anything that is not http(s). */
export function normalizeUrl(value: string): string | null {
  const url = URL.parse(value);
  if (!url || (url.protocol !== "https:" && url.protocol !== "http:")) return null;
  url.hash = "";
  url.searchParams.delete("utm_source");
  return url.toString().replace(/\/$/, "");
}

const isAmount = (n: number) => n > 0 && n <= 1e9;
const clip = (text: string, max: number) => text.trim().slice(0, max);

function seenOnly(urls: string[], seen: ReadonlySet<string>): string[] {
  const known = new Set([...seen].map(normalizeUrl));
  return urls
    .filter((url) => {
      const normal = normalizeUrl(url);
      return normal !== null && known.has(normal);
    })
    .slice(0, 5);
}

function buildPrices(
  answer: Generated,
  ctx: ValidationContext,
  errors: string[],
): DestinationData["prices"] {
  return CATEGORIES.flatMap((category) => {
    const rows = TIERS.flatMap((tier) => {
      const found = answer.prices.filter((p) => p.category === category && p.tier === tier);
      const [price] = found;
      if (!price || found.length > 1) {
        errors.push(`Need exactly one ${category} ${tier} price`);
        return [];
      }
      const cited = seenOnly(price.sources, ctx.seenUrls);
      const amount = Math.round(price.amount);
      if (!isAmount(amount)) errors.push(`${category} ${tier} amount is out of range`);
      if (cited.length === 0) errors.push(`${category} ${tier} has no source from your searches`);
      return [
        {
          category,
          tier,
          amount,
          unit: category === "stay" ? ("per_room_night" as const) : ("per_person_day" as const),
          note: clip(price.note, 200),
          lastVerified: null,
          sources: cited,
        },
      ];
    });
    if (rows.some((row, i) => i > 0 && row.amount <= (rows[i - 1]?.amount ?? 0))) {
      errors.push(`${category} must rise from local to mid to popular`);
    }
    return rows;
  });
}

function buildFlights(
  answer: Generated,
  ctx: ValidationContext,
  errors: string[],
): DestinationData["flights"] {
  return AIRPORTS.flatMap((from) => {
    const flight = answer.flights.find((f) => f.from === from);
    if (!flight) {
      errors.push(`Missing flights from ${from}`);
      return [];
    }
    const low = Math.round(flight.low);
    const high = Math.round(flight.high);
    const cited = seenOnly(flight.sources, ctx.seenUrls);
    if (!isAmount(low) || !isAmount(high) || low > high) errors.push(`Bad flight range from ${from}`);
    if (cited.length === 0) errors.push(`Flights from ${from} have no source from your searches`);
    // Season is not modelled: one range covers every month.
    return Array.from({ length: 12 }, (_, i) => ({
      from,
      month: i + 1,
      low,
      high,
      lastVerified: null,
      sources: cited,
    }));
  });
}

function buildFees(answer: Generated, ctx: ValidationContext): DestinationData["fees"] {
  return [...FEES].flatMap(([id, rule]) => {
    const fee = answer.fees.find((f) => f.id === id);
    if (!fee) return [];
    const cited = seenOnly(fee.sources, ctx.seenUrls);
    const amount = Math.round(fee.amount);
    if (cited.length === 0 || !isAmount(amount) || !ctx.currencies.has(fee.currency)) return [];
    return [
      {
        id,
        label: clip(fee.label, 80),
        amount,
        currency: fee.currency,
        ...rule,
        note: clip(fee.note, 200),
        lastVerified: null,
        sources: cited,
      },
    ];
  });
}

export function validateGenerated(raw: unknown, ctx: ValidationContext): Validation {
  const parsed = generatedSchema.safeParse(raw);
  if (!parsed.success) {
    const errors = parsed.error.issues.slice(0, 10).map((i) => `${i.path.join(".")}: ${i.message}`);
    return { ok: false, reason: "invalid", errors };
  }
  const answer = parsed.data;
  if (answer.verdict !== "ok") return { ok: false, reason: "rejected", verdict: answer.verdict };

  // Not left to the model's verdict: only trips abroad are supported.
  if (answer.countryCode.toUpperCase() === "PH") return { ok: false, reason: "rejected", verdict: "domestic" };

  const errors: string[] = [];
  const name = clip(answer.name, 80);
  const id = slugify(name).slice(0, 60);
  const countryCode = answer.countryCode.toUpperCase();
  if (id.length < 2) errors.push("Name is not usable");
  if (!/^[A-Z]{2}$/.test(countryCode)) errors.push("countryCode must be two letters");
  if (!/^[A-Z]{3}$/.test(answer.airport)) errors.push("airport must be an IATA code");
  if (!ctx.currencies.has(answer.currency)) errors.push(`Unsupported currency ${clip(answer.currency, 10)}`);

  const data: DestinationData = {
    id,
    name,
    airport: answer.airport,
    currency: answer.currency,
    prices: buildPrices(answer, ctx, errors),
    fees: buildFees(answer, ctx),
    flights: buildFlights(answer, ctx, errors),
  };
  return errors.length > 0
    ? { ok: false, reason: "invalid", errors }
    : { ok: true, countryCode, data };
}
