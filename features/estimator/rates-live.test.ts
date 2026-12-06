import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

import { placeholderRates } from "./rates";
import { getRates, parseRates } from "./rates-live";

afterEach(() => vi.unstubAllGlobals());

describe("parseRates", () => {
  it("inverts units-per-peso into pesos-per-unit", () => {
    const rates = parseRates({ rates: { IDR: 250, THB: 0.5 } });
    expect(rates).toEqual({ IDR: 0.004, THB: 2, PHP: 1 });
  });

  it.each([[null], [{}], [{ rates: { IDR: 250 } }], [{ rates: { IDR: 0, THB: 1 } }], [{ rates: { IDR: "x", THB: 1 } }]])(
    "returns null for malformed data (%j)",
    (body) => {
      expect(parseRates(body)).toBeNull();
    },
  );
});

describe("getRates", () => {
  const respond = (init: { ok: boolean; status?: number; json?: unknown }) =>
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: init.ok, status: init.status ?? 200, json: async () => init.json }));

  it("returns live rates when the fetch succeeds", async () => {
    respond({ ok: true, json: { rates: { IDR: 250, THB: 0.5 } } });
    expect(await getRates()).toEqual({ IDR: 0.004, THB: 2, PHP: 1 });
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
