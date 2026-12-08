import { describe, expect, it } from "vitest";

import { estimate } from "./estimate";
import type { DestinationData, Rates, TripInput } from "./types";

// 1 IDR = 0.01 PHP keeps the expected numbers easy to check by hand.
const rates: Rates = { IDR: 0.01, THB: 1, PHP: 1 };

const data: DestinationData = {
  id: "test",
  name: "Test",
  airport: "TST",
  currency: "IDR",
  prices: [
    ["stay", "per_room_night", 100_000, 200_000, 400_000],
    ["food", "per_person_day", 50_000, 100_000, 200_000],
    ["transport", "per_person_day", 20_000, 40_000, 80_000],
    ["activities", "per_person_day", 30_000, 60_000, 120_000],
  ].flatMap(([category, unit, local, mid, popular]) =>
    (["local", "mid", "popular"] as const).map((tier, i) => ({
      category: category as "stay",
      tier,
      amount: [local, mid, popular][i] as number,
      unit: unit as "per_room_night",
      note: "",
      lastVerified: null,
    })),
  ),
  fees: [
    { id: "tax", label: "Tax", amount: 1620, currency: "PHP", unit: "per_person", optional: false, note: "", lastVerified: null },
    { id: "insurance", label: "Insurance", amount: 500, currency: "PHP", unit: "per_person", optional: true, note: "", lastVerified: null },
  ],
  flights: [{ from: "MNL", month: 3, low: 10_000, high: 14_000, lastVerified: null }],
};

const trip: TripInput = {
  destination: "test",
  from: "MNL",
  startDate: "2026-03-01",
  endDate: "2026-03-07",
  travelers: 2,
  tiers: { stay: "mid", food: "mid", transport: "mid", activities: "mid" },
  optionalFees: {},
  overrides: {},
};

const line = (input: TripInput, id: string, d = data) =>
  estimate(input, d, rates).lines.find((l) => l.id === id)?.amount;

describe("estimate", () => {
  it("copies sources onto the lines they price", () => {
    const sourced = {
      ...data,
      prices: data.prices.map((p) => ({ ...p, sources: ["https://example.com/p"] })),
      fees: data.fees.map((f) => ({ ...f, sources: ["https://example.com/f"] })),
      flights: data.flights.map((f) => ({ ...f, sources: ["https://example.com/a"] })),
    };
    const sources = Object.fromEntries(estimate(trip, sourced, rates).lines.map((l) => [l.id, l.sources]));
    expect(sources["stay"]).toEqual(["https://example.com/p"]);
    expect(sources["tax"]).toEqual(["https://example.com/f"]);
    expect(sources["flight"]).toEqual(["https://example.com/a"]);
    expect(estimate(trip, data, rates).lines[0]).not.toHaveProperty("sources");
  });

  it("throws when a currency has no exchange rate", () => {
    expect(() => estimate(trip, data, { PHP: 1 })).toThrow(/No exchange rate for IDR/);
  });

  it("derives nights and days from the dates", () => {
    const result = estimate(trip, data, rates);
    expect([result.nights, result.days]).toEqual([6, 7]);
  });

  it.each([
    [1, 1],
    [2, 1],
    [3, 2],
  ])("prices stay for %i travelers as %i room(s)", (travelers, rooms) => {
    // mid stay: 200,000 IDR x rooms x 6 nights, at 0.01 PHP -> centavos
    expect(line({ ...trip, travelers }, "stay")).toBe(200_000 * rooms * 6);
  });

  it("scales food per person per day", () => {
    // 100,000 IDR x 2 travelers x 7 days
    expect(line(trip, "food")).toBe(100_000 * 2 * 7);
  });

  it("uses the midpoint of the flight range per traveler", () => {
    expect(line(trip, "flight")).toBe(12_000 * 2 * 100);
  });

  it("makes total equal cheapest when every tier is local, priciest when popular", () => {
    const all = (tier: "local" | "popular"): TripInput => ({
      ...trip,
      tiers: { stay: tier, food: tier, transport: tier, activities: tier },
    });
    const { cheapest, priciest } = estimate(trip, data, rates);
    expect(estimate(all("local"), data, rates).total).toBe(cheapest);
    expect(estimate(all("popular"), data, rates).total).toBe(priciest);
    expect(cheapest).toBeLessThan(estimate(trip, data, rates).total);
    expect(estimate(trip, data, rates).total).toBeLessThan(priciest);
  });

  it("drops an optional fee when it is switched off", () => {
    const on = estimate(trip, data, rates).total;
    const off = estimate({ ...trip, optionalFees: { insurance: false } }, data, rates).total;
    expect(on - off).toBe(500 * 2 * 100);
  });

  it("keeps non-optional fees even if the input tries to switch them off", () => {
    expect(line({ ...trip, optionalFees: { tax: false } }, "tax")).toBe(1620 * 2 * 100);
  });

  it("flags unverified lines and clears the flag for verified ones", () => {
    const verified = {
      ...data,
      flights: [{ ...data.flights[0]!, lastVerified: "2026-12-01" }],
    };
    const flag = (d: DestinationData) =>
      estimate(trip, d, rates).lines.find((l) => l.id === "flight")?.unverified;
    expect(flag(data)).toBe(true);
    expect(flag(verified)).toBe(false);
  });

  it("returns integer centavos for awkward rates", () => {
    const result = estimate(trip, data, { IDR: 0.0035, THB: 1, PHP: 1 });
    for (const l of result.lines) expect(Number.isInteger(l.amount)).toBe(true);
    expect(Number.isInteger(result.total)).toBe(true);
  });

  it.each([
    ["same day", { endDate: "2026-03-01" }],
    ["end before start", { endDate: "2026-02-20" }],
    ["malformed date", { startDate: "03/01/2026" }],
    ["zero travelers", { travelers: 0 }],
  ])("throws on %s", (_name, patch) => {
    expect(() => estimate({ ...trip, ...patch }, data, rates)).toThrow();
  });

  describe("overrides", () => {
    it("replaces a line amount and marks it overridden", () => {
      const result = estimate({ ...trip, overrides: { flight: 25_000 } }, data, rates);
      const flight = result.lines.find((l) => l.id === "flight");
      expect(flight).toMatchObject({ amount: 25_000 * 100, overridden: true });
      expect(result.lines.filter((l) => l.overridden)).toHaveLength(1);
    });

    it("applies to a tiered line and keeps it in cheapest and priciest", () => {
      const base = estimate(trip, data, rates);
      const result = estimate({ ...trip, overrides: { stay: 10_000 } }, data, rates);
      const stayMid = base.lines.find((l) => l.id === "stay")!.amount;
      const diff = stayMid - 10_000 * 100;
      expect(base.total - result.total).toBe(diff);
      const stayLocal = estimate({ ...trip, tiers: { ...trip.tiers, stay: "local" } }, data, rates)
        .lines.find((l) => l.id === "stay")!.amount;
      const stayPopular = estimate({ ...trip, tiers: { ...trip.tiers, stay: "popular" } }, data, rates)
        .lines.find((l) => l.id === "stay")!.amount;
      expect(base.cheapest - result.cheapest).toBe(stayLocal - 10_000 * 100);
      expect(base.priciest - result.priciest).toBe(stayPopular - 10_000 * 100);
    });

    it("ignores an unknown id", () => {
      expect(estimate({ ...trip, overrides: { nope: 5 } }, data, rates)).toEqual(
        estimate(trip, data, rates),
      );
    });

    it.each([[-5], [1.5], [Number.NaN]])("ignores an invalid amount (%s)", (bad) => {
      expect(estimate({ ...trip, overrides: { flight: bad } }, data, rates)).toEqual(
        estimate(trip, data, rates),
      );
    });

    it("allows an override of zero", () => {
      expect(line({ ...trip, overrides: { tax: 0 } }, "tax")).toBe(0);
    });
  });

  it("throws when there is no flight data for the airport and month", () => {
    expect(() => estimate({ ...trip, from: "DVO" }, data, rates)).toThrow(/flight/i);
  });
});
