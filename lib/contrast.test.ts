import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";

const INK = "#0A2A33";
const SUN = "#FFB000";
const TIDE = "#0E4F5C";
const CREAM = "#FFF8EC";
const WHITE = "#FFFFFF";
// Text-safe coral: --coral in app/globals.css (9 100% 39%, #C81E00).
const CORAL = "#C81E00";

describe("contrastRatio", () => {
  it("is 21 for black on white", () => {
    expect(contrastRatio("#000000", WHITE)).toBeCloseTo(21, 5);
  });
  it("is symmetric", () => {
    expect(contrastRatio(INK, SUN)).toBeCloseTo(contrastRatio(SUN, INK), 10);
  });
  it("passes ink on sun", () => {
    expect(contrastRatio(INK, SUN)).toBeGreaterThanOrEqual(4.5);
  });
  it("passes white on tide", () => {
    expect(contrastRatio(WHITE, TIDE)).toBeGreaterThanOrEqual(4.5);
  });
  it("passes coral text on cream and white", () => {
    expect(contrastRatio(CORAL, CREAM)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(CORAL, WHITE)).toBeGreaterThanOrEqual(4.5);
  });
});
