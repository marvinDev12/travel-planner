// Manual quality gate: real, paid OpenAI calls. Skipped unless RUN_GATE is set.
import { mkdir, writeFile } from "node:fs/promises";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

import { getRates, RATES_URL, parseRates } from "../rates-live";
import { generateDestination } from "./generate";

const PRICES = { "gpt-6-luna": [0.1, 0.5], "gpt-6.1-terra": [1, 5] } as const;
const model = process.env["GATE_MODEL"] === "gpt-6.1-terra" ? "gpt-6.1-terra" : "gpt-6-luna";

describe.skipIf(!process.env["RUN_GATE"])("generation quality gate", () => {
  it.each(["Bali", "Bangkok", "Da Nang"])(
    "generates %s",
    async (place) => {
      const apiKey = process.env["OPEN_API_KEY"];
      if (!apiKey) throw new Error("OPEN_API_KEY is not set");
      // Live rates only: the fallback list would hide currencies.
      const live = parseRates(await (await fetch(RATES_URL)).json()) ?? (await getRates());

      const started = Date.now();
      const result = await generateDestination(place, { apiKey, model, currencies: new Set(Object.keys(live)) });
      const seconds = Math.round((Date.now() - started) / 1000);

      const [input, output] = PRICES[model];
      const costUsd = result.ok
        ? (result.usage.inputTokens * input + result.usage.outputTokens * output) / 1e6 + result.usage.searches * 0.01
        : null;
      await mkdir("gate-output", { recursive: true });
      const slug = place.toLowerCase().replaceAll(" ", "-");
      await writeFile(`gate-output/${model}-${slug}.json`, JSON.stringify({ model, seconds, costUsd, ...result }, null, 2));

      expect(result).toMatchObject({ ok: true });
    },
    300_000,
  );
});
