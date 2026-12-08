import type { DestinationData, FeeRecord } from "./engine/types";

const TIERED = [
  ["stay", "per_room_night", 300_000, 900_000, 2_500_000],
  ["food", "per_person_day", 120_000, 300_000, 700_000],
  ["transport", "per_person_day", 70_000, 150_000, 350_000],
  ["activities", "per_person_day", 60_000, 250_000, 600_000],
] as const;

const fee = (id: string, optional: boolean): FeeRecord => ({
  id, label: id, amount: 500, currency: "PHP", unit: "per_person", optional, note: "", lastVerified: null,
});

export const baliFixture: DestinationData = {
  id: "bali",
  name: "Bali, Indonesia",
  airport: "DPS",
  currency: "IDR",
  prices: TIERED.flatMap(([category, unit, ...amounts]) =>
    (["local", "mid", "popular"] as const).map((tier, i) => ({
      category, tier, unit, amount: amounts[i] ?? 0, note: "", lastVerified: null,
    })),
  ),
  fees: [fee("ph-travel-tax", false), fee("travel-insurance", true), fee("esim", true)],
  flights: (["MNL", "CEB", "CRK", "DVO"] as const).flatMap((from) =>
    Array.from({ length: 12 }, (_, i) => ({ from, month: i + 1, low: 13_000, high: 22_000, lastVerified: null })),
  ),
};
