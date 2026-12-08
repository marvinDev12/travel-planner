import { expect, it } from "vitest";

import { formatPeso } from "./format";

it("formats centavos as whole pesos with a separator", () => {
  expect(formatPeso(1_234_500)).toBe("₱12,345");
  expect(formatPeso(0)).toBe("₱0");
});
