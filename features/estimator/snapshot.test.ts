import { expect, it } from "vitest";

import { parseSnapshot } from "./snapshot";

const valid = {
  lines: [
    { id: "flight", label: "Flight", kind: "flight", amount: 100, note: "", unverified: true, overridden: false },
  ],
  total: 100,
  cheapest: 90,
  priciest: 110,
  nights: 6,
  days: 7,
};

it("accepts a stored estimate", () => {
  expect(parseSnapshot(valid)).toEqual(valid);
});

it("keeps line sources", () => {
  const sourced = { ...valid, lines: valid.lines.map((l) => ({ ...l, sources: ["https://example.com/a"] })) };
  expect(parseSnapshot(sourced)).toEqual(sourced);
});

it("rejects a source that is not a web page, since stored snapshots are user writable", () => {
  const bad = { ...valid, lines: valid.lines.map((l) => ({ ...l, sources: ["javascript:alert(1)"] })) };
  expect(parseSnapshot(bad)).toBeNull();
});

it.each([[null], [{}], [{ ...valid, total: "100" }], [{ ...valid, lines: [{ id: "x" }] }]])(
  "rejects malformed data (%j)",
  (bad) => {
    expect(parseSnapshot(bad)).toBeNull();
  },
);
