import { expect, it } from "vitest";

import { hasRatesFor, placeholderRates } from "./rates";
import { baliFixture } from "./test-fixtures";

it("knows when a destination can be converted", () => {
  expect(hasRatesFor(baliFixture, placeholderRates)).toBe(true);
  expect(hasRatesFor({ ...baliFixture, currency: "JPY" }, placeholderRates)).toBe(false);
  const fees = baliFixture.fees.map((fee) => ({ ...fee, currency: "USD" }));
  expect(hasRatesFor({ ...baliFixture, fees }, placeholderRates)).toBe(false);
});
