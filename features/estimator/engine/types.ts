export type Tier = "local" | "mid" | "popular";
export type Category = "stay" | "food" | "transport" | "activities";
export type Airport = "MNL" | "CEB" | "CRK" | "DVO";
/** ISO 4217 code. */
export type Currency = string;

/** PHP per 1 unit of the currency. PHP is always 1. */
export type Rates = Record<Currency, number>;

/** Web pages a generated amount came from. */
type Sources = string[];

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
  sources?: Sources;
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
  sources?: Sources;
}

export interface FlightRecord {
  from: Airport;
  /** 1-12, month of departure. */
  month: number;
  /** Round trip, PHP pesos per person. */
  low: number;
  high: number;
  lastVerified: LastVerified;
  sources?: Sources;
}

export interface DestinationData {
  id: string;
  name: string;
  /** IATA code of the main arrival airport. */
  airport: string;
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
  /** Line id -> actual amount in whole PHP pesos. Replaces the estimate for that line. */
  overrides: Record<string, number>;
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
  /** True when the amount was replaced by the user's actual price. */
  overridden: boolean;
  sources?: Sources;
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
