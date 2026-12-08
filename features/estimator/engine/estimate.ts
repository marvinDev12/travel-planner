import type {
  Category,
  Currency,
  DestinationData,
  Estimate,
  Line,
  Rates,
  Tier,
  TripInput,
} from "./types";

const CATEGORIES: readonly Category[] = ["stay", "food", "transport", "activities"];
const MS_PER_DAY = 86_400_000;
const CATEGORY_LABELS: Record<Category, string> = {
  stay: "Stay",
  food: "Food",
  transport: "Local transport",
  activities: "Activities",
};

function toCentavos(amount: number, currency: Currency, rates: Rates): number {
  const rate = rates[currency];
  if (rate === undefined) throw new Error(`No exchange rate for ${currency}`);
  return Math.round(amount * rate * 100);
}

function parseDate(value: string): number {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(value) : Number.NaN;
  if (Number.isNaN(time)) throw new Error(`Invalid date: ${value}`);
  return time;
}

/** Replaces a line's amount with the user's actual price (whole pesos). Invalid values are ignored. */
function applyOverride(line: Line, overrides: Record<string, number>): Line {
  const pesos = overrides[line.id];
  if (pesos === undefined || !Number.isInteger(pesos) || pesos < 0) return line;
  return { ...line, amount: pesos * 100, overridden: true };
}

function fixedLines(
  input: TripInput,
  data: DestinationData,
  rates: Rates,
  startTime: number,
): Line[] {
  const month = new Date(startTime).getUTCMonth() + 1;
  const flight = data.flights.find((f) => f.from === input.from && f.month === month);
  if (!flight) throw new Error(`No flight data for ${input.from} in month ${month}`);

  const lines: Line[] = [
    {
      id: "flight",
      label: "Flight (typical range, round trip)",
      kind: "flight",
      amount: toCentavos(((flight.low + flight.high) / 2) * input.travelers, "PHP", rates),
      note: `Typical ${flight.low}-${flight.high} PHP per person`,
      unverified: flight.lastVerified === null,
      overridden: false,
      ...(flight.sources && { sources: flight.sources }),
    },
    ...data.fees
      .filter((fee) => !fee.optional || input.optionalFees[fee.id] !== false)
      .map((fee): Line => ({
        id: fee.id,
        label: fee.label,
        kind: "fee",
        amount: toCentavos(
          fee.amount * (fee.unit === "per_person" ? input.travelers : 1),
          fee.currency,
          rates,
        ),
        note: fee.note,
        unverified: fee.lastVerified === null,
        overridden: false,
        ...(fee.sources && { sources: fee.sources }),
      })),
  ];
  return lines.map((line) => applyOverride(line, input.overrides));
}

export function estimate(
  input: TripInput,
  data: DestinationData,
  rates: Rates,
): Estimate {
  const start = parseDate(input.startDate);
  const nights = Math.round((parseDate(input.endDate) - start) / MS_PER_DAY);
  if (nights < 1) throw new Error("End date must be after start date");
  if (!Number.isInteger(input.travelers) || input.travelers < 1) {
    throw new Error("Travelers must be a whole number of at least 1");
  }

  const days = nights + 1;
  const rooms = Math.ceil(input.travelers / 2);

  const tierLine = (category: Category, tier: Tier): Line => {
    const price = data.prices.find((p) => p.category === category && p.tier === tier);
    if (!price) throw new Error(`No ${tier} price for ${category} in ${data.id}`);
    const quantity =
      price.unit === "per_room_night" ? rooms * nights : input.travelers * days;
    const line: Line = {
      id: category,
      label: CATEGORY_LABELS[category],
      kind: category,
      tier,
      amount: toCentavos(price.amount * quantity, data.currency, rates),
      note: price.note,
      unverified: price.lastVerified === null,
      overridden: false,
      ...(price.sources && { sources: price.sources }),
    };
    return applyOverride(line, input.overrides);
  };

  const fixed = fixedLines(input, data, rates, start);
  const sum = (lines: Line[]) => lines.reduce((acc, l) => acc + l.amount, 0);
  const tiered = (pick: (category: Category) => Tier) =>
    CATEGORIES.map((category) => tierLine(category, pick(category)));
  const fixedTotal = sum(fixed);

  const lines = [...tiered((c) => input.tiers[c]), ...fixed];
  return {
    lines,
    total: sum(lines),
    cheapest: fixedTotal + sum(tiered(() => "local")),
    priciest: fixedTotal + sum(tiered(() => "popular")),
    nights,
    days,
  };
}
