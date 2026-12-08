const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

/** Formats integer PHP centavos as whole pesos, e.g. 1_234_500 -> "₱12,345". */
export const formatPeso = (centavos: number) => peso.format(centavos / 100);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const parts = (iso: string) => {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return { y, month: MONTHS[m - 1] ?? "", d };
};

/** "2027-02-10", "2027-02-16" -> "Feb 10 to 16, 2027". Inputs are valid ISO dates (YYYY-MM-DD). */
export function formatDateRange(startIso: string, endIso: string): string {
  const s = parts(startIso);
  const e = parts(endIso);
  if (s.y !== e.y) return `${s.month} ${s.d}, ${s.y} to ${e.month} ${e.d}, ${e.y}`;
  if (s.month !== e.month) return `${s.month} ${s.d} to ${e.month} ${e.d}, ${e.y}`;
  return `${s.month} ${s.d} to ${e.d}, ${e.y}`;
}

/** A stored timestamp as "Dec 6, 2026", in Philippine time so server and reader agree on the day. */
export const formatSavedDate = (timestamp: string) =>
  new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  });

const UNITS = {
  per_room_night: "per room per night",
  per_person_day: "per person per day",
  per_person: "per person",
  per_trip: "per trip",
} as const;

/** The unit price an amount was built from, e.g. "IDR 150,000 per person". */
export const formatBasis = (amount: number, currency: string, unit: keyof typeof UNITS) =>
  `${new Intl.NumberFormat("en-PH", { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 0 }).format(amount)} ${UNITS[unit]}`;
