import { describe, expect, it } from "vitest";

import { formatBasis } from "./format";

const plain = (text: string) => text.replace(/\s/g, " ");

describe("formatBasis", () => {
  it("shows the source amount with its unit", () => {
    expect(plain(formatBasis(1_336_000, "IDR", "per_room_night"))).toBe("IDR 1,336,000 per room per night");
    expect(plain(formatBasis(1600, "PHP", "per_trip"))).toBe("PHP 1,600 per trip");
  });
});
