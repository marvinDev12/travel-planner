import { describe, expect, it } from "vitest";

import { addNights, dayAfter } from "./trip-dates";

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
