import { cacheLife } from "next/cache";
import { z } from "zod";

import type { Rates } from "./engine/types";
import { placeholderRates } from "./rates";

// Frankfurter publishes ECB reference rates: free, no API key.
const RATES_URL = "https://api.frankfurter.dev/v1/latest?base=PHP&symbols=IDR,THB";
const FETCH_TIMEOUT_MS = 3000;

const responseSchema = z.object({
  rates: z.object({ IDR: z.number().positive(), THB: z.number().positive() }),
});

/** The API returns foreign units per 1 PHP; the engine wants PHP per 1 foreign unit. */
export function parseRates(body: unknown): Rates | null {
  const parsed = responseSchema.safeParse(body);
  if (!parsed.success) return null;
  const { IDR, THB } = parsed.data.rates;
  return { IDR: 1 / IDR, THB: 1 / THB, PHP: 1 };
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
