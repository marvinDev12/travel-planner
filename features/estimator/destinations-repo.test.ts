import { beforeEach, describe, expect, it, vi } from "vitest";

import { getDestination, listDestinations } from "./destinations-repo";
import { baliFixture } from "./test-fixtures";

let result: { data: unknown; error: { message: string } | null };
const query = {
  select: () => query,
  eq: () => query,
  order: () => Promise.resolve(result),
  maybeSingle: () => Promise.resolve(result),
};
const from = vi.fn(() => query);

vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ from }) }));

const row = { country_code: "ID", data: baliFixture };

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://localhost");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
  from.mockClear();
  result = { data: row, error: null };
});

describe("getDestination", () => {
  it("returns the stored destination with our entry fees", async () => {
    const data = await getDestination("bali");
    expect(data?.name).toBe("Bali, Indonesia");
    expect(data?.fees.map((f) => f.id)).toContain("bali-levy");
    expect(data?.entryFeesChecked).toBe(true);
  });

  it.each(["", "Bali", "../x", "a b", "x".repeat(61)])("never queries a bad id %j", async (id) => {
    expect(await getDestination(id)).toBeNull();
    expect(from).not.toHaveBeenCalled();
  });

  it.each([
    ["a query error", { data: null, error: { message: "boom" } }],
    ["no row", { data: null, error: null }],
    ["a malformed row", { data: { country_code: "ID", data: { id: "bali" } }, error: null }],
    ["a row for another id", { data: { country_code: "ID", data: { ...baliFixture, id: "hue" } }, error: null }],
    ["a script source link", {
      data: { country_code: "ID", data: { ...baliFixture, prices: baliFixture.prices.map((p) => ({ ...p, sources: ["javascript:alert(1)"] })) } },
      error: null,
    }],
  ])("returns null for %s", async (_name, response) => {
    result = response;
    expect(await getDestination("bali")).toBeNull();
  });

  it("returns null without the Supabase env vars", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect(await getDestination("bali")).toBeNull();
  });
});

describe("listDestinations", () => {
  it("returns ids and names", async () => {
    result = { data: [{ id: "bali", name: "Bali, Indonesia" }], error: null };
    expect(await listDestinations()).toEqual([{ id: "bali", name: "Bali, Indonesia" }]);
  });

  it("returns an empty list on a query error", async () => {
    result = { data: null, error: { message: "boom" } };
    expect(await listDestinations()).toEqual([]);
  });
});
