import { describe, expect, it } from "vitest";

import { initialDestination } from "./initial-destination";

describe("initialDestination", () => {
  it("keeps a known destination", () => {
    expect(initialDestination("bangkok", ["bali", "bangkok"])).toBe("bangkok");
  });
  it.each(["nope", "", null])("falls back to the first destination for %j", (raw) => {
    expect(initialDestination(raw, ["bali", "bangkok"])).toBe("bali");
  });
  it("is empty when there are no destinations", () => {
    expect(initialDestination(null, [])).toBe("");
  });
});
