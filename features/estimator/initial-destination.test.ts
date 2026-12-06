import { describe, expect, it } from "vitest";

import { destinations } from "./data";
import { initialDestination } from "./initial-destination";

const first = Object.keys(destinations)[0];

describe("initialDestination", () => {
  it("keeps a known destination", () => {
    expect(initialDestination("thailand")).toBe("thailand");
  });
  it.each(["nope", "", null])("falls back to the first destination for %j", (raw) => {
    expect(initialDestination(raw)).toBe(first);
  });
});
