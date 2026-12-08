import { describe, expect, it } from "vitest";

import { destinationId, parseTripParams as parse, toTripParams } from "./params";
import { baliFixture } from "./test-fixtures";

const parseTripParams = (params: Parameters<typeof parse>[0]) => parse(params, baliFixture);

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
    ["a destination other than the loaded one", { dest: "mars" }],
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

  it("defaults every tier to mid", () => {
    expect(parseTripParams(valid)?.tiers).toEqual({
      stay: "mid",
      food: "mid",
      transport: "mid",
      activities: "mid",
    });
  });

  it("parses tiers and falls back to mid for an invalid one", () => {
    const input = parseTripParams({ ...valid, stay: "popular", food: "local", transport: "bogus" });
    expect(input?.tiers).toMatchObject({ stay: "popular", food: "local", transport: "mid" });
  });

  it("reads switched-off optional fees and ignores unknown or required ids", () => {
    const input = parseTripParams({ ...valid, opt: "esim,ph-travel-tax,nonsense" });
    expect(input?.optionalFees).toEqual({ esim: false });
  });

  it("reads ov.<id> overrides and ignores invalid amounts", () => {
    const input = parseTripParams({
      ...valid,
      "ov.stay": "25000",
      "ov.food": "-5",
      "ov.flight": "1.5",
      "ov.esim": "abc",
      "ov.tax": "0",
    });
    expect(input?.overrides).toEqual({ stay: 25000, tax: 0 });
  });

  it("round-trips tiers, switched-off fees and overrides through toTripParams", () => {
    const input = parseTripParams({
      ...valid,
      stay: "popular",
      opt: "esim,travel-insurance",
      "ov.flight": "30000",
    });
    expect(input).not.toBeNull();
    const query = Object.fromEntries(toTripParams(input!));
    expect(parseTripParams(query)).toEqual(input);
  });
});

describe("destinationId", () => {
  it("reads the first dest value", () => {
    expect(destinationId({ dest: ["da-nang", "bali"] })).toBe("da-nang");
  });
  it.each([undefined, "", "Bali", "../x", "x".repeat(61)])("returns null for %j", (dest) => {
    expect(destinationId({ dest })).toBeNull();
  });
});
