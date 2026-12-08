import type { Line } from "./engine/types";

export type GroupId = "stay" | "food" | "transport" | "activities" | "flight" | "fees";

export interface Group {
  id: GroupId;
  label: string;
  /** Integer PHP centavos. */
  amount: number;
  /** Whole percent of the total. Percents of non-empty groups add up to 100. */
  percent: number;
}

const GROUPS: readonly [GroupId, string][] = [
  ["stay", "Stay"],
  ["food", "Food"],
  ["transport", "Local transport"],
  ["activities", "Activities"],
  ["flight", "Flight"],
  ["fees", "Fees and extras"],
];

/** Sums lines into the six groups of the composition bar, dropping empty ones. */
export function groupLines(lines: readonly Line[]): Group[] {
  const sums = new Map<GroupId, number>();
  for (const line of lines) {
    const id: GroupId = line.kind === "fee" ? "fees" : line.kind;
    sums.set(id, (sums.get(id) ?? 0) + line.amount);
  }
  const groups = GROUPS.map(([id, label]) => ({ id, label, amount: sums.get(id) ?? 0 })).filter(
    (g) => g.amount > 0,
  );
  const total = groups.reduce((s, g) => s + g.amount, 0);

  // Largest remainder: floor every share, then hand the missing points to the biggest remainders.
  const exact = groups.map((g) => (g.amount / total) * 100);
  const percents = exact.map(Math.floor);
  let missing = 100 - percents.reduce((s, p) => s + p, 0);
  const byRemainder = exact
    .map((x, i) => ({ i, r: x - Math.floor(x) }))
    .sort((a, b) => b.r - a.r);
  for (const { i } of byRemainder) {
    if (missing <= 0) break;
    percents[i] = (percents[i] ?? 0) + 1;
    missing -= 1;
  }
  return groups.map((g, i) => ({ ...g, percent: percents[i] ?? 0 }));
}
