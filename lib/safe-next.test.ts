import { expect, it } from "vitest";

import { safeNextPath } from "./safe-next";

it("keeps a same-site path with its query", () => {
  expect(safeNextPath("/plan?dest=bali&n=2", "/")).toBe("/plan?dest=bali&n=2");
});

it.each([
  [null],
  [undefined],
  [""],
  ["https://evil.example"],
  ["//evil.example"],
  ["/\\evil.example"],
  ["plan"],
])("falls back for %s", (value) => {
  expect(safeNextPath(value, "/protected")).toBe("/protected");
});
