import type { Rates } from "./engine/types";

// Fallback rates (PHP per 1 unit), used only when the live lookup in rates-live.ts fails.
export const placeholderRates: Rates = { IDR: 0.0035, THB: 1.89, VND: 0.00247, PHP: 1 };
