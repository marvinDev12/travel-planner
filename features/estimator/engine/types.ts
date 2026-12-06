export type Tier = "local" | "mid" | "popular";
export type Category = "stay" | "food" | "transport" | "activities";
export type Airport = "MNL" | "CEB" | "CRK" | "DVO";
export type Currency = "IDR" | "THB" | "PHP";

/** PHP per 1 unit of the currency. PHP is always 1. */
export type Rates = Record<Currency, number>;

/** ISO date (YYYY-MM-DD) the price was checked against a real source, or null if unverified. */
export type LastVerified = string | null;

export interface PriceRecord {
  category: Category;
  tier: Tier;
  /** Whole units of the destination currency. */
  amount: number;
  unit: "per_room_night" | "per_person_day";
  note: string;
  lastVerified: LastVerified;
}

export interface FeeRecord {
  id: string;
  label: string;
  /** Whole units of `currency`. */
  amount: number;
  currency: Currency;
  unit: "per_person" | "per_trip";
  optional: boolean;
  note: string;
  lastVerified: LastVerified;
}

export interface FlightRecord {
  from: Airport;
  /** 1-12, month of departure. */
  month: number;
  /** Round trip, PHP pesos per person. */
  low: number;
  high: number;
  lastVerified: LastVerified;
}

export interface DestinationData {
  id: string;
  name: string;
  currency: Currency;
  prices: PriceRecord[];
  fees: FeeRecord[];
  flights: FlightRecord[];
}

export interface TripInput {
  destination: string;
  from: Airport;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD */
  endDate: string;
  travelers: number;
  tiers: Record<Category, Tier>;
  /** Optional fees are on unless set to false here. */
  optionalFees: Record<string, boolean>;
}

export interface Line {
  id: string;
  label: string;
  kind: Category | "flight" | "fee";
  tier?: Tier;
  /** Integer PHP centavos. */
  amount: number;
  note: string;
  unverified: boolean;
}

export interface Estimate {
  lines: Line[];
  /** Integer PHP centavos. */
  total: number;
  cheapest: number;
  priciest: number;
  nights: number;
  days: number;
}
