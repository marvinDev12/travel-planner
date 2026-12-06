import { describe, expect, it } from "vitest";

import { addNights, dayAfter, endAfterStartChange } from "./trip-dates";

describe("addNights", () => {
  it("adds nights within a month", () => {
    expect(addNights("2027-02-10", 7)).toBe("2027-02-17");
  });
  it("crosses a year boundary", () => {
    expect(addNights("2026-12-28", 7)).toBe("2027-01-04");
  });
  it("handles a leap day", () => {
    expect(addNights("2028-02-28", 1)).toBe("2028-02-29");
  });
});

describe("dayAfter", () => {
  it("rolls over the year", () => {
    expect(dayAfter("2026-12-31")).toBe("2027-01-01");
  });
});

describe("endAfterStartChange", () => {
  it("fills an empty return with the day after", () => {
    expect(endAfterStartChange("2027-02-10", "")).toBe("2027-02-11");
  });
  it("moves a return equal to departure", () => {
    expect(endAfterStartChange("2027-02-10", "2027-02-10")).toBe("2027-02-11");
  });
  it("moves a return before departure", () => {
    expect(endAfterStartChange("2027-02-10", "2027-02-05")).toBe("2027-02-11");
  });
  it("keeps a return after departure", () => {
    expect(endAfterStartChange("2027-02-10", "2027-02-20")).toBe("2027-02-20");
  });
  it("rolls over the year", () => {
    expect(endAfterStartChange("2026-12-31", "")).toBe("2027-01-01");
  });
});
