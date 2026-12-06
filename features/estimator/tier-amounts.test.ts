import { expect, it } from "vitest";

import { destinations } from "./data";
import { estimate } from "./engine/estimate";
import type { TripInput } from "./engine/types";
import { placeholderRates } from "./rates";
import { tierAmounts } from "./tier-amounts";

const bali = destinations["bali"];
const input: TripInput = {
  destination: "bali",
  from: "MNL",
  startDate: "2027-02-10",
  endDate: "2027-02-16",
  travelers: 2,
  tiers: { stay: "mid", food: "mid", transport: "mid", activities: "mid" },
  optionalFees: {},
  overrides: {},
};

it("matches the line amount the engine gives after choosing each tier", () => {
  if (!bali) throw new Error("bali data missing");
  const amounts = tierAmounts(input, bali, placeholderRates, "food");
  expect(amounts.local).toBeLessThan(amounts.mid);
  expect(amounts.mid).toBeLessThan(amounts.popular);
  const chosen = estimate({ ...input, tiers: { ...input.tiers, food: "popular" } }, bali, placeholderRates);
  expect(chosen.lines.find((l) => l.id === "food")?.amount).toBe(amounts.popular);
});

it("ignores an actual price entered for the same line", () => {
  if (!bali) throw new Error("bali data missing");
  const withOverride = { ...input, overrides: { food: 123_456 } };
  expect(tierAmounts(withOverride, bali, placeholderRates, "food")).toEqual(
    tierAmounts(input, bali, placeholderRates, "food"),
  );
});
