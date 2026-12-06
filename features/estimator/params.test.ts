import { describe, expect, it } from "vitest";

import { parseTripParams, toTripParams } from "./params";

const valid = { dest: "bali", from: "MNL", start: "2026-03-01", end: "2026-03-07", n: "2" };

describe("parseTripParams", () => {
  it("parses a valid query", () => {
    expect(parseTripParams(valid)).toMatchObject({
      destination: "bali",
      from: "MNL",
      startDate: "2026-03-01",
      endDate: "2026-03-07",
      travelers: 2,
    });
  });

  it.each([
    ["unknown destination", { dest: "mars" }],
    ["unknown airport", { from: "XXX" }],
    ["end not after start", { end: "2026-03-01" }],
    ["impossible date", { start: "2026-02-31" }],
    ["zero travelers", { n: "0" }],
    ["too many travelers", { n: "21" }],
    ["fractional travelers", { n: "1.5" }],
    ["missing field", { n: undefined }],
  ])("returns null for %s", (_name, patch) => {
    expect(parseTripParams({ ...valid, ...patch })).toBeNull();
  });

  it("uses the first value when a param is repeated", () => {
    expect(parseTripParams({ ...valid, n: ["3", "9"] })?.travelers).toBe(3);
  });

  it("round-trips through toTripParams", () => {
    const input = parseTripParams(valid);
    expect(input).not.toBeNull();
    const query = Object.fromEntries(toTripParams(input!));
    expect(parseTripParams(query)).toEqual(input);
  });
});
