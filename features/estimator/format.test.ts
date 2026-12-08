import { expect, it } from "vitest";

import { formatDateRange, formatPeso, formatSavedDate } from "./format";

it("formats centavos as whole pesos with a separator", () => {
  expect(formatPeso(1_234_500)).toBe("₱12,345");
  expect(formatPeso(0)).toBe("₱0");
});

it("formats a date range within one month, across months and across years", () => {
  expect(formatDateRange("2027-02-10", "2027-02-16")).toBe("Feb 10 to 16, 2027");
  expect(formatDateRange("2027-02-28", "2027-03-03")).toBe("Feb 28 to Mar 3, 2027");
  expect(formatDateRange("2026-12-28", "2027-01-03")).toBe("Dec 28, 2026 to Jan 3, 2027");
});

it("formats a saved timestamp as a month-name date in Manila time", () => {
  expect(formatSavedDate("2026-12-06T10:00:00Z")).toBe("Dec 6, 2026");
  // 17:00 UTC is already the next day in Manila (UTC+8).
  expect(formatSavedDate("2026-12-06T17:00:00Z")).toBe("Dec 7, 2026");
});
