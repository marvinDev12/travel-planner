import { describe, expect, it } from "vitest";

import { ctx, good } from "./fixture";
import { slugify, validateGenerated } from "./validate";

type Answer = typeof good;

const changed = (edit: (answer: Answer) => void): Answer => {
  const answer = structuredClone(good);
  edit(answer);
  return answer;
};

const first = <T>(list: T[]): T => {
  const [item] = list;
  if (item === undefined) throw new Error("empty list in fixture");
  return item;
};

const at = <T>(list: T[], index: number): T => first(list.slice(index));

describe("validateGenerated", () => {
  it("stores whole amounts only, since the reader rejects fractions", () => {
    const r = validateGenerated(
      changed((a) => {
        first(a.prices).amount = 400_000.4;
        first(a.fees).amount = 9.99;
        first(a.flights).low = 5_000.5;
      }),
      ctx,
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const amounts = [...r.data.prices.map((p) => p.amount), ...r.data.fees.map((f) => f.amount), ...r.data.flights.flatMap((f) => [f.low, f.high])];
    expect(amounts.every(Number.isInteger)).toBe(true);
    expect(r.data.fees[0]?.amount).toBe(10);
  });

  it("rejects a Philippine place even when the model says ok", () => {
    expect(validateGenerated(changed((a) => (a.countryCode = "ph")), ctx)).toEqual({
      ok: false,
      reason: "rejected",
      verdict: "domestic",
    });
  });

  it("builds DestinationData from a good answer", () => {
    const r = validateGenerated(good, ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.countryCode).toBe("VN");
    expect(r.data.id).toBe("da-nang");
    expect(r.data.prices).toHaveLength(12);
    expect(r.data.prices.find((p) => p.category === "stay")?.unit).toBe("per_room_night");
    expect(r.data.prices.find((p) => p.category === "food")?.unit).toBe("per_person_day");
    expect(r.data.flights).toHaveLength(48);
    expect(r.data.prices.every((p) => p.lastVerified === null)).toBe(true);
    expect(r.data.fees).toHaveLength(1);
  });

  it.each([
    ["a missing price", (a: Answer) => a.prices.pop()],
    ["a duplicate price", (a: Answer) => a.prices.push(first(a.prices))],
    ["mid not above local", (a: Answer) => (at(a.prices, 1).amount = 400_000)],
    ["popular not above mid", (a: Answer) => (at(a.prices, 2).amount = 1_000_000)],
    ["a zero amount", (a: Answer) => (first(a.prices).amount = 0)],
    ["a price without sources", (a: Answer) => (first(a.prices).sources = [])],
    ["an unseen source", (a: Answer) => (first(a.prices).sources = ["https://example.com/made-up"])],
    ["flight low above high", (a: Answer) => (first(a.flights).low = 20_000)],
    ["a missing airport", (a: Answer) => a.flights.pop()],
    ["a flight without a seen source", (a: Answer) => (first(a.flights).sources = [])],
    ["an unsupported currency", (a: Answer) => (a.currency = "XXX")],
    ["a name with no letters", (a: Answer) => (a.name = "!!")],
  ])("rejects %s", (_name, edit) => {
    const r = validateGenerated(changed(edit), ctx);
    expect(r).toMatchObject({ ok: false, reason: "invalid" });
  });

  it("reports a malformed answer as invalid", () => {
    expect(validateGenerated({ verdict: "ok" }, ctx)).toMatchObject({ ok: false, reason: "invalid" });
  });

  it("drops a fee without a seen source or with an unsupported currency", () => {
    const r = validateGenerated(
      changed((a) => {
        a.fees.push({ ...first(a.fees), id: "esim", sources: [] });
        a.fees.push({ ...first(a.fees), id: "atm-card-fees", currency: "XXX" });
      }),
      ctx,
    );
    expect(r.ok && r.data.fees.map((f) => f.id)).toEqual(["airport-transfer"]);
  });

  it("keeps only the fees we know, once each", () => {
    const ids = ["ph-travel-tax", "visa-on-arrival", "tourist-levy", "airport-transfer", "flight", "stay", "tips", "travel-insurance", "checked-baggage"];
    const r = validateGenerated(
      changed((a) => a.fees.push(...ids.map((id) => ({ ...first(a.fees), id })))),
      ctx,
    );
    expect(r.ok && r.data.fees.map((f) => f.id)).toEqual(["airport-transfer"]);
  });

  it.each([
    ["airport-transfer", "per_trip", false],
    ["atm-card-fees", "per_trip", false],
    ["esim", "per_person", true],
  ])("sets the unit of %s itself", (id, unit, optional) => {
    const wrong = unit === "per_trip" ? "per_person" : "per_trip";
    const r = validateGenerated(
      changed((a) => (a.fees = [{ ...first(a.fees), id, unit: wrong, optional: !optional }])),
      ctx,
    );
    expect(r.ok && r.data.fees[0]).toMatchObject({ id, unit, optional });
  });

  it("passes a rejection verdict through even when the rest is empty", () => {
    const answer = { ...good, verdict: "country", prices: [], flights: [], fees: [] };
    expect(validateGenerated(answer, ctx)).toEqual({ ok: false, reason: "rejected", verdict: "country" });
  });

  it("matches a source that differs only by tracking, slash or hash", () => {
    const r = validateGenerated(
      changed((a) => (first(a.prices).sources = ["https://example.com/stay/?utm_source=openai#rates"])),
      ctx,
    );
    expect(r.ok).toBe(true);
  });

  it("never counts a non-web URL as a source", () => {
    const seenUrls = new Set([...ctx.seenUrls, "javascript:alert(1)"]);
    const r = validateGenerated(
      changed((a) => (first(a.prices).sources = ["javascript:alert(1)"])),
      { ...ctx, seenUrls },
    );
    expect(r.ok).toBe(false);
  });
});

describe("slugify", () => {
  it.each([
    [" Đà  Nẵng ", "da-nang"],
    ["Da Nang", "da-nang"],
    ["Koh Samui, Thailand!", "koh-samui-thailand"],
  ])("turns %j into %s", (name, slug) => {
    expect(slugify(name)).toBe(slug);
  });
});
