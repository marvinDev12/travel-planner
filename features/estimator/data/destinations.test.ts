import { describe, expect, it } from "vitest";

import { destinations } from "./index";

const AIRPORTS = ["MNL", "CEB", "CRK", "DVO"] as const;
const CATEGORIES = ["stay", "food", "transport", "activities"] as const;
const TIERS = ["local", "mid", "popular"] as const;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

describe.each(Object.values(destinations))("$name data", (data) => {
  it("has every tier for every category", () => {
    for (const category of CATEGORIES) {
      for (const tier of TIERS) {
        const matches = data.prices.filter((p) => p.category === category && p.tier === tier);
        expect(matches, `${category}/${tier}`).toHaveLength(1);
      }
    }
  });

  it("has a flight record for every airport and month", () => {
    for (const from of AIRPORTS) {
      for (let month = 1; month <= 12; month++) {
        const matches = data.flights.filter((f) => f.from === from && f.month === month);
        expect(matches, `${from} month ${month}`).toHaveLength(1);
      }
    }
  });

  it("has flight low <= high", () => {
    for (const f of data.flights) expect(f.low).toBeLessThanOrEqual(f.high);
  });

  it("has positive integer amounts", () => {
    const amounts = [
      ...data.prices.map((p) => p.amount),
      ...data.fees.map((f) => f.amount),
      ...data.flights.flatMap((f) => [f.low, f.high]),
    ];
    for (const amount of amounts) {
      expect(Number.isInteger(amount) && amount > 0).toBe(true);
    }
  });

  it("orders tiers local < mid < popular", () => {
    for (const category of CATEGORIES) {
      const [local, mid, popular] = TIERS.map(
        (tier) => data.prices.find((p) => p.category === category && p.tier === tier)?.amount ?? 0,
      );
      expect(local).toBeLessThan(mid ?? 0);
      expect(mid).toBeLessThan(popular ?? 0);
    }
  });

  it("has lastVerified as an ISO date or null", () => {
    const dates = [...data.prices, ...data.fees, ...data.flights].map((r) => r.lastVerified);
    for (const date of dates) {
      expect(date === null || ISO_DATE.test(date)).toBe(true);
    }
  });

  it("has a three-letter airport code", () => {
    expect(data.airport).toMatch(/^[A-Z]{3}$/);
  });

  it("has unique fee ids", () => {
    const ids = data.fees.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
