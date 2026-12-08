import { describe, expect, it } from "vitest";

import type { DestinationData } from "./engine/types";
import { withEntryFees } from "./entry-fees";

const data = (id: string): DestinationData => ({
  id,
  name: id,
  airport: "XXX",
  currency: "PHP",
  prices: [],
  fees: [{ id: "esim", label: "eSIM", amount: 400, currency: "PHP", unit: "per_person", optional: true, note: "", lastVerified: null }],
  flights: [],
});

const ids = (id: string, country: string) => withEntryFees(data(id), country).fees.map((fee) => fee.id);

describe("withEntryFees", () => {
  it("adds the travel tax and the fixed allowances to every destination", () => {
    const result = withEntryFees(data("tokyo"), "JP");
    expect(result.fees.map((f) => f.id)).toEqual(["ph-travel-tax", "esim", "travel-insurance", "checked-baggage"]);
    expect(result.fees[0]).toMatchObject({ amount: 1620, currency: "PHP", unit: "per_person", optional: false });
    expect(result.fees[2]).toMatchObject({ amount: 800, optional: true, unit: "per_person" });
    expect(result.fees[3]).toMatchObject({ amount: 2000, optional: true, unit: "per_person" });
  });

  it("adds the Bali levy to Bali only", () => {
    expect(ids("bali", "ID")).toContain("bali-levy");
    expect(withEntryFees(data("bali"), "ID").fees.find((f) => f.id === "bali-levy")).toMatchObject({ amount: 150_000, currency: "IDR" });
    expect(ids("yogyakarta", "ID")).not.toContain("bali-levy");
  });

  it.each([
    ["ID", true],
    ["TH", false],
    ["VN", false],
    ["JP", false],
  ])("marks entry fees for %s as checked: %s", (country, checked) => {
    expect(withEntryFees(data("x"), country).entryFeesChecked).toBe(checked);
  });

  it("never repeats an id", () => {
    const once = withEntryFees(data("bali"), "ID");
    const twice = withEntryFees(once, "ID").fees.map((f) => f.id);
    expect(new Set(twice).size).toBe(twice.length);
  });
});
