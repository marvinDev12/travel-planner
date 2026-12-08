import { describe, expect, it } from "vitest";

import { planUrl } from "./plan-url";

describe("planUrl", () => {
  it("builds the same query a GET submit would", () => {
    const form = new FormData();
    form.set("dest", "bali");
    form.set("from", "MNL");
    form.set("start", "2027-01-10");
    form.set("end", "2027-01-15");
    form.set("n", "2");
    expect(planUrl(form)).toBe("/plan?dest=bali&from=MNL&start=2027-01-10&end=2027-01-15&n=2");
  });
});
