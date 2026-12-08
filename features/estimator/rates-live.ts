import { cacheLife } from "next/cache";
import { z } from "zod";

import type { Rates } from "./engine/types";
import { placeholderRates } from "./rates";

// ExchangeRate-API's open endpoint: free, no API key, attribution required.
export const RATES_URL = "https://open.er-api.com/v6/latest/PHP";
const FETCH_TIMEOUT_MS = 3000;

const responseSchema = z.object({
  result: z.literal("success"),
  rates: z.record(z.string(), z.number().positive()),
});

/** The API returns foreign units per 1 PHP; the engine wants PHP per 1 foreign unit. */
export function parseRates(body: unknown): Rates | null {
  const parsed = responseSchema.safeParse(body);
  if (!parsed.success) return null;
  const inverted = Object.entries(parsed.data.rates).map(([code, perPeso]) => [code, 1 / perPeso]);
  return { ...Object.fromEntries(inverted), PHP: 1 };
}

// Throws on any failure so a failed lookup is never cached; getRates() handles the fallback.
async function fetchLiveRates(): Promise<Rates> {
  "use cache";
  cacheLife("days");

  const response = await fetch(RATES_URL, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Exchange rate request failed: ${response.status}`);
  const rates = parseRates(await response.json());
  if (!rates) throw new Error("Exchange rate response had an unexpected shape");
  return rates;
}

/** Live exchange rates cached for a day, or the placeholder rates if the lookup fails. */
export async function getRates(): Promise<Rates> {
  try {
    return await fetchLiveRates();
  } catch {
    return placeholderRates;
  }
}
