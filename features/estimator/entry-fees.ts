import type { DestinationData, FeeRecord } from "./engine/types";

// Maintained by hand, never generated. lastVerified stays null until the founder signs off.
const PH_TRAVEL_TAX: FeeRecord = {
  id: "ph-travel-tax", label: "Philippine travel tax", amount: 1620, currency: "PHP", unit: "per_person", optional: false,
  note: "Full economy rate. Exemptions and reduced rates exist.", lastVerified: null,
  sources: ["https://tieza.gov.ph/full-travel-tax/"],
};

const ALLOWANCES: FeeRecord[] = [
  { id: "travel-insurance", label: "Travel insurance", amount: 800, currency: "PHP", unit: "per_person", optional: true, note: "Rough allowance for a one week policy", lastVerified: null },
  { id: "checked-baggage", label: "Checked baggage", amount: 2000, currency: "PHP", unit: "per_person", optional: true, note: "Rough allowance for one checked bag, round trip", lastVerified: null },
];

const BY_DESTINATION: Record<string, { country: string; fee: FeeRecord }> = {
  bali: {
    country: "ID",
    fee: {
      id: "bali-levy", label: "Bali tourist levy", amount: 150_000, currency: "IDR", unit: "per_person", optional: false,
      note: "Charged to foreign visitors.", lastVerified: null,
      sources: ["https://lovebali.baliprov.go.id/"],
    },
  },
};

// Countries whose entry rules for Philippine passports were confirmed on an official page.
// ID: visa-free per imigrasi.go.id. TH and VN are not confirmed yet.
const CHECKED_COUNTRIES = new Set(["ID"]);

export function withEntryFees(
  data: DestinationData,
  countryCode: string,
): DestinationData & { entryFeesChecked: boolean } {
  const local = BY_DESTINATION[data.id];
  const ours = [PH_TRAVEL_TAX, ...(local?.country === countryCode ? [local.fee] : [])];
  const added = new Set([...ours, ...ALLOWANCES].map((fee) => fee.id));
  return {
    ...data,
    fees: [...ours, ...data.fees.filter((fee) => !added.has(fee.id)), ...ALLOWANCES],
    entryFeesChecked: CHECKED_COUNTRIES.has(countryCode),
  };
}
