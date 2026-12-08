import type { DestinationData, Rates } from "./engine/types";

// Fallback rates (PHP per 1 unit), used only when the live lookup in rates-live.ts fails.
export const placeholderRates: Rates = { IDR: 0.0035, THB: 1.89, VND: 0.00247, PHP: 1 };

/** False when the engine could not convert this destination, which happens on fallback rates. */
export const hasRatesFor = (data: DestinationData, rates: Rates): boolean =>
  [data.currency, ...data.fees.map((fee) => fee.currency)].every((code) => rates[code] !== undefined);
