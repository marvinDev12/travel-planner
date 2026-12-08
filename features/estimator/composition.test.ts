import { expect, it } from "vitest";

import { groupLines } from "./composition";
import type { Line } from "./engine/types";

const line = (id: string, kind: Line["kind"], amount: number): Line => ({
  id,
  label: id,
  kind,
  amount,
  note: "",
  unverified: false,
  overridden: false,
});

it("merges fee lines into one group and keeps a stable order", () => {
  const groups = groupLines([
    line("fee-a", "fee", 100),
    line("flight", "flight", 300),
    line("stay", "stay", 500),
    line("fee-b", "fee", 100),
  ]);
  expect(groups.map((g) => [g.id, g.amount])).toEqual([
    ["stay", 500],
    ["flight", 300],
    ["fees", 200],
  ]);
});

it("makes percents add up to 100", () => {
  const groups = groupLines([line("a", "stay", 1), line("b", "food", 1), line("c", "flight", 1)]);
  expect(groups.reduce((s, g) => s + g.percent, 0)).toBe(100);
});

it("drops empty groups and handles a zero total", () => {
  expect(groupLines([line("stay", "stay", 0)])).toEqual([]);
  expect(groupLines([])).toEqual([]);
});
