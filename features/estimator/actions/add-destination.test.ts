import { beforeEach, describe, expect, it, vi } from "vitest";

import { placeholderRates } from "../rates";
import { baliFixture } from "../test-fixtures";
import { addDestination } from "./add-destination";

type Row = { id: string; country_code: string };

const live = { PHP: 1, VND: 0.002 };
const state = {
  rates: live as Record<string, number>,
  signedIn: true,
  claim: "ok",
  rows: [] as Row[],
  insertError: null as { code: string; message: string } | null,
};
const rpc = vi.fn((name: string) => Promise.resolve({ data: name === "claim_destination_request" ? state.claim : null, error: null }));
const userClient = {
  auth: { getClaims: () => Promise.resolve({ data: state.signedIn ? { claims: { sub: "user-1" } } : null }) },
  rpc,
  from: () => ({
    select: () => ({
      eq: (_column: string, id: string) => ({
        maybeSingle: () => Promise.resolve({ data: state.rows.find((r) => r.id === id) ?? null, error: null }),
      }),
    }),
  }),
};
const insert = vi.fn(() => Promise.resolve({ error: state.insertError }));
const admin = vi.fn(() => ({ from: () => ({ insert }) }));
const generate = vi.fn();
const updateTag = vi.fn();

vi.mock("@/lib/supabase/server", () => ({ createClient: () => Promise.resolve(userClient) }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => admin() }));
vi.mock("../generation/generate", () => ({ MODEL: "m", generateDestination: (...args: unknown[]) => generate(...args) }));
vi.mock("../rates-live", () => ({ getRates: () => Promise.resolve(state.rates) }));
vi.mock("../destinations-repo", () => ({ listDestinations: () => Promise.resolve(state.rows) }));
vi.mock("next/cache", () => ({ updateTag: (tag: string) => updateTag(tag) }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

const daNang = { ...baliFixture, id: "da-nang", name: "Da Nang", currency: "VND" };
const success = { ok: true, countryCode: "VN", data: daNang, usage: {} };

const submit = (place: string) => {
  const form = new FormData();
  form.set("place", place);
  return addDestination({ error: null }, form);
};
const calls = () => rpc.mock.calls.map(([name]) => name);

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("OPEN_API_KEY", "sk-test");
  vi.stubEnv("SUPABASE_SECRET_KEY", "secret");
  Object.assign(state, { rates: live, signedIn: true, claim: "ok", rows: [], insertError: null });
  generate.mockResolvedValue(success);
});

describe("addDestination", () => {
  it.each(["", " a ", "x".repeat(61), "Bali; drop", "<b>", "東京"])("rejects %j without claiming", async (place) => {
    expect((await submit(place)).error).toBe("Type the name of a city or island.");
    expect(rpc).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  it("sends a signed-out visitor to sign in", async () => {
    state.signedIn = false;
    await expect(submit("Da Nang")).rejects.toThrow("REDIRECT /auth/login?next=%2Fnew");
    expect(rpc).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  it("redirects to a place we already have without generating", async () => {
    state.rows = [{ id: "da-nang", country_code: "VN" }];
    await expect(submit("  Da Nang ")).rejects.toThrow("REDIRECT /?dest=da-nang#search");
    expect(rpc).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  it.each(["Danang", "da nang"])("opens the stored place for the spelling %j without paying again", async (place) => {
    state.rows = [{ id: "da-nang", country_code: "VN" }];
    await expect(submit(place)).rejects.toThrow("REDIRECT /?dest=da-nang#search");
    expect(rpc).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  it("locks different spellings of a new place together", async () => {
    await expect(submit("Da Nang")).rejects.toThrow("REDIRECT");
    expect(rpc).toHaveBeenCalledWith("claim_destination_request", { p_slug: "danang" });
    expect(rpc).toHaveBeenCalledWith("finish_destination_request", { p_slug: "danang" });
  });

  it("does not start research while exchange rates are unavailable", async () => {
    state.rates = placeholderRates;
    expect((await submit("Osaka")).error).toBe("Exchange rates are unavailable right now. Please try again later.");
    expect(rpc).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  it.each(["OPEN_API_KEY", "SUPABASE_SECRET_KEY"])("does not use up a request when %s is missing", async (name) => {
    vi.stubEnv(name, "");
    expect((await submit("Da Nang")).error).toBe("We couldn't get reliable prices. Please try again.");
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([
    ["in_progress", "Someone is already adding this place. Try again in a few minutes."],
    ["user_limit", "You've added 3 places today. Try again tomorrow."],
    ["global_limit", "We've hit today's limit. Try again tomorrow."],
  ])("explains the claim status %s without generating", async (status, message) => {
    state.claim = status;
    expect((await submit("Da Nang")).error).toBe(message);
    expect(generate).not.toHaveBeenCalled();
  });

  it.each([
    [{ ok: false, reason: "rejected", verdict: "country" }, "Name a city or island, not a country."],
    [{ ok: false, reason: "rejected", verdict: "domestic" }, "Only trips outside the Philippines for now."],
    [{ ok: false, reason: "rejected", verdict: "not_a_place" }, "We couldn't find that place."],
    [{ ok: false, reason: "failed", detail: "boom" }, "We couldn't get reliable prices. Please try again."],
  ])("explains the outcome %j and finishes the request", async (outcome, message) => {
    generate.mockResolvedValue(outcome);
    expect((await submit("Da Nang")).error).toBe(message);
    expect(calls()).toEqual(["claim_destination_request", "finish_destination_request"]);
    expect(admin).not.toHaveBeenCalled();
  });

  it("stores a new place with the admin client and opens it", async () => {
    await expect(submit("Da Nang")).rejects.toThrow("REDIRECT /?dest=da-nang#search");
    expect(admin).toHaveBeenCalledTimes(1);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ id: "da-nang", country_code: "VN", requested_by: "user-1" }));
    expect(updateTag).toHaveBeenCalledWith("destinations");
    expect(calls()).toContain("finish_destination_request");
  });

  it("opens the stored place instead of overwriting it", async () => {
    state.rows = [{ id: "da-nang", country_code: "VN" }];
    await expect(submit("Tourane")).rejects.toThrow("REDIRECT /?dest=da-nang#search");
    expect(insert).not.toHaveBeenCalled();
  });

  it("adds the country to the id when another country has that name", async () => {
    state.rows = [{ id: "da-nang", country_code: "XX" }];
    await expect(submit("Tourane")).rejects.toThrow("REDIRECT /?dest=da-nang-vn#search");
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ id: "da-nang-vn", data: expect.objectContaining({ id: "da-nang-vn" }) }),
    );
  });

  it("opens the place when someone else stored it first", async () => {
    state.insertError = { code: "23505", message: "duplicate" };
    await expect(submit("Da Nang")).rejects.toThrow("REDIRECT /?dest=da-nang#search");
  });

  it.each([
    ["an insert error", () => (state.insertError = { code: "500", message: "down" })],
    ["a thrown insert", () => insert.mockRejectedValueOnce(new Error("network"))],
  ])("finishes the request after %s", async (_name, arrange) => {
    arrange();
    expect((await submit("Da Nang")).error).toBe("We couldn't get reliable prices. Please try again.");
    expect(calls()).toContain("finish_destination_request");
  });
});
