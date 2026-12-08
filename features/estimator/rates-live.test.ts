import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

import { placeholderRates } from "./rates";
import { getRates, parseRates } from "./rates-live";

afterEach(() => vi.unstubAllGlobals());

const body = { result: "success", rates: { PHP: 1, IDR: 250, THB: 0.5, VND: 400 } };
const parsed = { PHP: 1, IDR: 0.004, THB: 2, VND: 0.0025 };

describe("parseRates", () => {
  it("inverts units-per-peso into pesos-per-unit", () => {
    expect(parseRates(body)).toEqual(parsed);
  });

  it.each([
    [null],
    [{}],
    [{ result: "error", rates: body.rates }],
    [{ result: "success" }],
    [{ result: "success", rates: { IDR: 0 } }],
    [{ result: "success", rates: { IDR: "x" } }],
  ])("returns null for malformed data (%j)", (bad) => {
    expect(parseRates(bad)).toBeNull();
  });
});

describe("getRates", () => {
  const respond = (init: { ok: boolean; status?: number; json?: unknown }) =>
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: init.ok, status: init.status ?? 200, json: async () => init.json }));

  it("returns live rates when the fetch succeeds", async () => {
    respond({ ok: true, json: body });
    expect(await getRates()).toEqual(parsed);
  });

  it("returns the placeholder rates when the fetch rejects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    expect(await getRates()).toEqual(placeholderRates);
  });

  it("returns the placeholder rates on an error response", async () => {
    respond({ ok: false, status: 503 });
    expect(await getRates()).toEqual(placeholderRates);
  });

  it("returns the placeholder rates when the response is malformed", async () => {
    respond({ ok: true, json: { nope: true } });
    expect(await getRates()).toEqual(placeholderRates);
  });
});
