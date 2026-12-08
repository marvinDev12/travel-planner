// A valid model answer, shared by the generation tests.
const url = (n: string) => `https://example.com/${n}`;

export const URLS = ["stay", "food", "transport", "activities", "fee", "flight"].map(url);

const price = (category: string, amounts: [number, number, number]) =>
  (["local", "mid", "popular"] as const).map((tier, i) => ({
    category,
    tier,
    amount: amounts[i],
    note: `${category} ${tier}`,
    sources: [url(category)],
  }));

export const good = {
  verdict: "ok",
  name: "Da Nang",
  countryCode: "VN",
  airport: "DAD",
  currency: "VND",
  prices: [
    ...price("stay", [400_000, 1_000_000, 2_000_000]),
    ...price("food", [80_000, 150_000, 300_000]),
    ...price("transport", [60_000, 150_000, 250_000]),
    ...price("activities", [40_000, 300_000, 900_000]),
  ],
  fees: [
    { id: "airport-transfer", label: "Airport transfers", amount: 200_000, currency: "VND", unit: "per_trip", optional: false, note: "Round trip", sources: [url("fee")] },
  ],
  flights: ["MNL", "CEB", "CRK", "DVO"].map((from) => ({
    from,
    low: 9_000,
    high: 15_000,
    sources: [url("flight")],
  })),
};

export const ctx = { seenUrls: new Set(URLS), currencies: new Set(["PHP", "VND"]) };
