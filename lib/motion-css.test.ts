import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

describe("globals.css motion", () => {
  it("neutralizes every animate-* class under reduced motion", () => {
    const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
    expect(start).toBeGreaterThanOrEqual(0);
    const block = css.slice(start);
    expect(block).toMatch(/\[class\*="animate-"\]\s*\{[^}]*animation:\s*none\s*!important/);
  });
  it("defines the coral token", () => {
    expect(css).toMatch(/--coral:\s*9 100% 44%;/);
  });
});
