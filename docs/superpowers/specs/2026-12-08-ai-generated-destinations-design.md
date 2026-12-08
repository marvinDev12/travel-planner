# AI-generated destination prices - Design

Date: 2026-12-08. Status: approved 2026-12-08. Replaces the "price data in repo files" choice (approach A) of 2026-12-06-travel-cost-estimator-design.md.

## Intent and why

The founder wants the estimate calculated automatically and wants to support many places, with no per-destination TypeScript file. A traveler names a destination; if we do not have it, OpenAI researches it with web search, we validate the result, store it, and reuse it.

## Goals

- Any destination abroad, added without a code change or deploy.
- Same budget experience as today: tiers local / mid / popular, totals, overrides, save, share.
- Low cost: a destination is generated once and reused.
- Every generated price is labelled unverified and links to its source.

## Non-goals

- Live prices from Google, Foursquare, Tripadvisor, Viator, Booking.com or Agoda.
- Affiliate links (later step).
- Admin UI. The founder verifies or corrects a price in the Supabase dashboard.
- Domestic Philippine trips.

## Anti-goals

- AI numbers presented as fact.
- A stranger running up the OpenAI bill.
- Storing partner data whose terms forbid it. Generated data must not be built from those APIs.

## Approaches considered

- **A. Generate once with an LLM plus web search, store in Supabase (chosen).** Covers stay, food, transport, activities and fees. Accuracy is the weak point.
- **B. Numbeo plus LLM.** USD 260/month, grounds only food and transport; no hotel rates seen.
- **C. Live place APIs.** Their terms forbid computing and storing our own figures (Google Maps Platform Terms 3.2.3(c), checked 2026-12-08), and none covers transport, fees or flights.

The founder chose A, then chose OpenAI as the provider instead of Claude.

## Evidence from the spike

A stand-in test (Claude Haiku agents, not OpenAI) for Bali and Da Nang produced the right data shape but: probably wrong visa fees for Filipinos, 6 of 12 Da Nang prices without a source, mid equal to popular, missing fees, 48-72 s per destination. OpenAI quality, cost and speed are untested.

## Constraints

- AGENTS.md rules: no new dependency without asking, validate untrusted input, RLS on every table, no RLS bypass without explicit approval, engine imports no React/Next/Supabase.
- OpenAI requires web-derived information to be shown with clickable inline citations.
- Frankfurter (current rate source) has only about 30 currencies and no VND.

## Design

### Flow

A destination is a city or island (Bali, Bangkok, Da Nang). A country name is not generated; the traveler is asked to name a place in it. (Founder.)

1. The traveler types a destination in the trip form. Existing ones are suggested.
2. Unknown name: a logged-in user can request it. A progress screen shows while it generates (reuse the look of the calculating screen). Expect up to about two minutes.
3. The server calls OpenAI (Responses API, `web_search` tool, structured output), validates, stores, and opens the budget.
4. Failure or rejected input: a plain message and a retry. Nothing partial is stored.

### Data

- New table `destinations`: `id` (slug, primary key), `name`, `country`, `data jsonb` (the `DestinationData` shape), `generated_at`, `requested_by`. RLS on. Anyone may read; no client may insert, update or delete.
- Writes happen only on the server with the Supabase secret key, after validation. The founder approved this on 2026-12-08 (it bypasses RLS, for this table's writes only).
- `bali` is regenerated through the same pipeline with the same id. `thailand` is dropped and replaced by cities, starting with `bangkok`. No links have been sent out, so no redirect is needed. (Founder; choosing Bangkok is the designer's call.) Then `features/estimator/data/` is deleted; tests keep a small fixture.
- Each price and fee gains `sources: string[]` (URLs). `Currency` becomes any ISO 4217 code.
- Flights and generated fees also carry `sources`.
- Flights: one typical round-trip PHP range per departure airport (MNL, CEB, CRK, DVO), applied to all months. Season is not modelled for generated destinations.

### Validation before storing (zod, pure, unit-tested)

- All 12 category x tier prices present, positive, with the expected unit.
- local < mid < popular in every category.
- Every price has at least one source URL, and it is one the web search actually returned.
- Currency is one the rate source supports.
- Flights present for all four airports with low <= high.
- Flight ranges need a source like prices do. A generated fee with no valid source is dropped, not stored. (Designer's call.)
- On failure: one retry with the errors, then give up.

### Entry rules and taxes

The model does not decide visa, travel tax or tourist levy amounts. They come from a short list we maintain per country (`features/estimator/entry-fees.ts`), checked against official sources, starting with Indonesia, Thailand, Vietnam plus the Philippine travel tax for all. Entries can be limited to one region, so the Bali levy does not apply to all of Indonesia. The builder drafts the amounts from official pages and the founder signs them off. (Designer's call.) A country not on the list shows "entry fees not checked" instead of a number. Other fees (transfers, insurance, eSIM, baggage, ATM) are generated.

### Cost and abuse limits

- Model: `gpt-6-luna` (USD 0.10 / 0.50 per 1M tokens); web search USD 10 per 1,000 calls plus search tokens. Rough estimate USD 0.10-0.15 per destination, not measured. If the quality gate fails, try `gpt-6.1-terra` (USD 1 / 5).
- Only logged-in users trigger generation. At most 3 new destinations per user per day and 20 per day overall.
- Cap web searches per generation at 10. Set a spend limit in the OpenAI project.
- The destination name is untrusted: length and character limits, passed as data, and the model must answer "not a real place abroad" for anything else.
- The same destination requested twice must not generate twice.

### Other changes

- Exchange rates move to open.er-api.com (free, no key, includes VND, requires attribution).
- Everything that reads the `destinations` object reads the table instead: trip form, destination cards, URL parsing, plan page, save action.
- `OPENAI_API_KEY` and the Supabase secret key are server-only env vars. OpenAI is called with `fetch`, so no new dependency.
- No automatic refresh in this version. Delete a row to regenerate it.

### Hosting

Vercel. With Fluid compute the function limit is 300 s (from search results of Vercel's docs, 2026-12-08), so generation runs inside the request with no background job. Set `maxDuration = 300` on the route that generates, and give the OpenAI calls, including the retry, an overall deadline below that.

### Changes accepted at the quality gate (2026-12-08)

- Model: `gpt-6.1-terra`.
- Flights: `low` is the cheapest and `high` the typical round-trip fare on a route page.
- Travel insurance and checked baggage are fixed PHP allowances for every destination (800 and 2,000, unverified), not generated.
- The model may set only airport transfer, ATM or card fees and eSIM; code fixes their units. Numbeo is not used as a source.
- The OpenAI key env var is `OPEN_API_KEY`.

### Quality gate (first milestone)

A script generates Bali, Bangkok and Da Nang through the real OpenAI call and validation. The founder judges the numbers, plus measured cost and time. UI and database work start only if accepted. If `gpt-6-luna` fails, try `gpt-6.1-terra`; if that fails, stop and rethink. (Designer's call.) Needs an OpenAI API key and a project spend limit from the founder.

## Left to the builder

Prompt wording, JSON schema details, file layout, how duplicate requests are locked, how rate limits are counted, milestone breakdown.
