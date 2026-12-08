# Travel Cost Estimator (MVP) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a Filipino traveler get an itemized, tiered PHP budget for a trip to Bali or Thailand, adjust it with real prices, and share it by link, delivered as small reviewable pull requests.

**Architecture:** A pure estimate function takes trip inputs, a destination's price data (typed files in the repo) and exchange rates, and returns line items plus total, cheapest and priciest. Trip state lives in the URL query string. Supabase stores only saved budgets (inputs plus a frozen snapshot) and share tokens.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind 3, shadcn/ui, Supabase (@supabase/ssr), pnpm, Vitest (added in S3).

**Spec:** docs/superpowers/specs/2026-12-06-travel-cost-estimator-design.md

## Working agreement (applies to every milestone)

- One milestone = one branch (`feat/mN-<name>`) = one pull request into `main`. The app builds and works after each merge.
- After opening the PR, **stop and wait for the founder's review and approval.** Do not start the next milestone.
- Every PR body states: objective, acceptance criteria, how to test manually, and the output of `pnpm lint`, `pnpm test` and `pnpm build`.
- Commit messages end with the attribution line given by the harness.

## Global Constraints

- Abroad trips only. Destinations: Bali (IDR) and Thailand (THB). Departure airports: Manila (MNL), Cebu (CEB), Clark (CRK), Davao (DVO).
- Tiers: `local`, `mid`, `popular`. Categories with tiers: `stay`, `food`, `transport`, `activities`.
- Stay is per room per night, two travelers per room, rounded up. Food, transport, activities are per person per day. Nights = end date minus start date. Days = nights + 1.
- Money output is integer PHP centavos. Price data is authored in whole units of its own currency (IDR, THB, or PHP for flights and Philippine fees).
- "Cheapest" = every tiered category at `local`. "Priciest" = every tiered category at `popular`. Flights and automatic fees are identical in both. Optional fees (insurance, eSIM, baggage) are on by default and toggleable.
- Every price record carries `lastVerified`: an ISO date string (`YYYY-MM-DD`) or `null`. `null` shows an "unverified" label in the UI.
- No login to estimate. Login only to save and share. A shared link is a frozen snapshot and can be turned off.
- Minimal dependencies. No admin UI, no live price APIs, no itinerary or group features.
- Files are kebab-case. Import with the `@/` alias.

## Review Focus

- **Travelers 1, 2, 3:** rooms are 1, 1, 2. (Test in M1.)
- **End date same as or before start date:** the form rejects it and `/plan` never crashes. (M1 and M2.)
- **Missing or malformed query params on `/plan`:** redirect to home, no crash. (M2.)
- **Flight data gap:** every departure airport and month has a flight record for each destination, enforced by a data test. (M1, M4.)
- **Exchange-rate fetch fails or is slow:** the page still renders with the placeholder rates. (M8.)
- **Another user's budget or an unknown or stopped share token:** not readable, not editable, 404 for tokens. (M6, M7.)

---

## Standards track (done before M1; see AGENTS.md)

S1 lint baseline, S2 pinned dependencies and strict TS flags, S3 Vitest and CI, S4 AGENTS.md and engineering docs are separate PRs. S5 (import boundaries via ESLint, complexity warnings, Knip) runs after M2. S6 (Supabase init, migrations folder, generated types, pgTAP) runs immediately before M6.

---

## M0: Baseline (done)

The repo has no commits yet and `.superpowers/` (mockup scratch folder) is not ignored.

- [ ] Add `.superpowers/` to `.gitignore`.
- [ ] Ask the founder to confirm, then make one commit of the existing starter kit plus the design doc and this plan on `main`, and push to `origin`. Run `git status` first and confirm no `.env` file is staged.

**Done when:** `git log` shows one commit on `main`, pushed.

---

## M1: Estimate engine with Bali data and tests (no UI)

**Objective:** a tested, pure function that turns a trip into a Bali budget.

**Files:**
- Create: `features/estimator/engine/types.ts`, `features/estimator/engine/estimate.ts`, `features/estimator/engine/estimate.test.ts`, `features/estimator/data/bali.ts`, `features/estimator/data/index.ts`, `features/estimator/data/destinations.test.ts`
- Modify: `package.json` (remove `--passWithNoTests` from the `test` script now that tests exist).

**Interfaces (Produces):**
```ts
// features/estimator/engine/types.ts
type Tier = "local" | "mid" | "popular";
type Category = "stay" | "food" | "transport" | "activities";
type Airport = "MNL" | "CEB" | "CRK" | "DVO";
type Currency = "IDR" | "THB" | "PHP";
type Rates = Record<Currency, number>; // PHP per 1 unit; PHP is 1

interface PriceRecord { category: Category; tier: Tier; amount: number; unit: "per_room_night" | "per_person_day"; note: string; lastVerified: string | null /* ISO date YYYY-MM-DD, or null */ }
interface FeeRecord { id: string; label: string; amount: number; currency: Currency; unit: "per_person" | "per_trip"; optional: boolean; note: string; lastVerified: string | null /* ISO date YYYY-MM-DD, or null */ }
interface FlightRecord { from: Airport; month: number; low: number; high: number; lastVerified: string | null /* ISO date YYYY-MM-DD, or null */ } // PHP pesos per person, round trip
interface DestinationData { id: string; name: string; currency: Currency; prices: PriceRecord[]; fees: FeeRecord[]; flights: FlightRecord[] }

interface TripInput { destination: string; from: Airport; startDate: string; endDate: string; travelers: number; tiers: Record<Category, Tier>; optionalFees: Record<string, boolean> } // dates are YYYY-MM-DD
interface Line { id: string; label: string; kind: Category | "flight" | "fee"; tier?: Tier; amount: number; note: string; unverified: boolean }
interface Estimate { lines: Line[]; total: number; cheapest: number; priciest: number; nights: number; days: number }

// features/estimator/engine/estimate.ts
function estimate(input: TripInput, data: DestinationData, rates: Rates): Estimate

// features/estimator/data/index.ts
const destinations: Record<string, DestinationData>; // "bali" only in M1
```
Flight line amount is the midpoint of `low` and `high`, times travelers.

- [ ] **Step 1: Remove `--passWithNoTests` from the `test` script** (Vitest and CI were added in S3). Verify `pnpm test` now fails with "no test files".
- [ ] **Step 2: Write failing tests in `estimate.test.ts`** using a small inline fixture `DestinationData` (not the Bali file): `rooms are ceil(travelers/2)` (travelers 1, 2, 3 give 1, 1, 2 rooms of stay cost); `food scales per person per day`; `nights and days come from dates` (2026-03-01 to 2026-03-07 gives 6 and 7); `cheapest uses local and priciest uses popular for every tier category`; `optional fees off lowers total`; `null lastVerified sets unverified`; `amounts are integer centavos` (rate 0.0035 PHP per IDR); `end date not after start date throws`.
- [ ] **Step 3: Run `pnpm test`.** Expected: FAIL, `estimate` not defined.
- [ ] **Step 4: Implement `types.ts` and `estimate()`** to make the tests pass. Round each line to integer centavos with `Math.round`.
- [ ] **Step 5: Write failing data tests in `destinations.test.ts`**, parameterized over `Object.values(destinations)`: `has all 3 tiers for every category`; `has a flight record for every airport and month 1-12`; `flight low <= high`; `every amount is a positive integer`; `lastVerified is an ISO date or null`.
- [ ] **Step 6: Create `bali.ts`** with AI-drafted, `lastVerified: null` data. Fees to include (founder verifies amounts later; each `note` says where to check): Philippine travel tax (PHP, per person), Bali tourist levy (IDR, per person), visa on arrival (IDR, per person), exchange and ATM fees (per trip), airport transfers, plus optional insurance, eSIM, baggage. Register it in `index.ts`.
- [ ] **Step 7: Run `pnpm test`, `pnpm lint`, `pnpm build`.** Expected: all pass.
- [ ] **Step 8: Commit, push, open PR "M1: estimate engine and Bali data". Stop.**

**Acceptance:** tests pass; `estimate()` on a 2-traveler, 6-night Bali trip returns sensible lines (ask founder to eyeball amounts in the PR description table); no UI change.
**Manual test:** `pnpm test`; read `features/estimator/data/bali.ts` and flag any price that looks wrong.

---

## M2: Trip form and itemized Bali estimate (no login)

**Objective:** a visitor fills one form and sees an itemized Bali budget at default tiers.

**Files:**
- Create: `features/estimator/engine/params.ts`, `features/estimator/engine/params.test.ts`, `features/estimator/components/trip-form.tsx`, `features/estimator/components/budget-lines.tsx`, `app/plan/page.tsx`
- Modify: `app/page.tsx` (replace tutorial and hero content with the form; keep nav, `AuthButton`, `ThemeSwitcher`), `lib/supabase/proxy.ts` (allow `/plan` without login)

**Interfaces:**
- Consumes: `estimate`, `destinations`, types from M1.
- Produces: `parseTripParams(params: Record<string, string | string[] | undefined>): TripInput | null` and `toTripParams(input: TripInput): URLSearchParams` in `features/estimator/engine/params.ts`. Query keys: `dest`, `from`, `start`, `end`, `n`. Tiers default to `mid`, optional fees default on. Returns `null` for unknown destination or airport, invalid dates, end not after start, or `n` outside 1-20.
- Placeholder rates live in `features/estimator/engine/rates.ts` as `placeholderRates: Rates` (use rough current values, comment that M8 replaces them).

- [ ] **Step 1: Write failing tests in `params.test.ts`:** `parses a valid query`; `returns null for unknown destination`; `returns null when end is not after start`; `returns null for n=0 and n=21`; `round-trips through toTripParams`.
- [ ] **Step 2: Run `pnpm test`, see FAIL. Implement `params.ts` and `rates.ts`. Run, see PASS.**
- [ ] **Step 3: Build `trip-form.tsx`** as a plain `<form method="get" action="/plan">` (no client state), with destination options generated from `destinations`, airport select, date inputs (`min` on end), travelers number input, using existing `components/ui` Button, Input, Label. Render it in `app/page.tsx`.
- [ ] **Step 4: Build `app/plan/page.tsx`** (server component): parse `searchParams` with `parseTripParams`; `redirect("/")` on `null`; otherwise run `estimate` and render `budget-lines.tsx` (label, note, amount in ₱ with thousands separators, an "unverified" badge using `components/ui/badge`, and the total).
- [ ] **Step 5: Wrap the `/plan` content that reads `searchParams` in `<Suspense>`** (the repo sets `cacheComponents: true`; request data outside Suspense fails the build). **In `lib/supabase/proxy.ts`**, add `!request.nextUrl.pathname.startsWith("/plan")` to the redirect condition.
- [ ] **Step 6: Verify:** `pnpm test`, `pnpm lint`, `pnpm build`, then manual test below.
- [ ] **Step 7: Commit, push, open PR "M2: trip form and Bali estimate". Stop.**

**Acceptance:** logged-out visitor submits the form and lands on `/plan?...` with itemized lines and a total; bad or missing params redirect home; `/protected` still requires login.
**Manual test:** open `/` logged out, submit MNL to Bali, 2 travelers, 7 days; open `/plan` with no params (expect redirect to `/`); open `/plan?dest=bali&n=0&...` (expect redirect); open `/protected` logged out (expect login page).

---

## M3: Tier picker and cheapest/priciest line

**Objective:** users choose a tier per category and see the price range (layout "B" from the design).

**Files:**
- Create: `features/estimator/components/tier-picker.tsx`
- Modify: `features/estimator/engine/params.ts` (+ tests), `app/plan/page.tsx`, `features/estimator/components/budget-lines.tsx`

**Interfaces:**
- Produces: query keys `stay`, `food`, `transport`, `activities` (value `local|mid|popular`) and `opt` (comma-separated ids of optional fees switched **off**). `parseTripParams` and `toTripParams` handle them; invalid tier values fall back to `mid`.

- [ ] **Step 1: Extend `params.test.ts`:** `parses tiers`; `invalid tier falls back to mid`; `opt lists disabled optional fees`; round trip.
- [ ] **Step 2: Run, see FAIL. Implement. Run, see PASS.**
- [ ] **Step 3: Build `tier-picker.tsx`:** three links (not buttons) per category row that navigate to the same URL with that category's tier changed, so state stays in the URL and no client JS is needed. Selected tier is visually distinct.
- [ ] **Step 4: Update the budget screen:** one row per category with picker and amount; show the tier's explanation (`note`) on each row; optional fees get an on/off link; summary line "Total ₱X · cheapest ₱Y · priciest ₱Z".
- [ ] **Step 5: Verify** with `pnpm test`, `pnpm lint`, `pnpm build`, and the manual test.
- [ ] **Step 6: Commit, push, open PR "M3: tier picker and range summary". Stop.**

**Acceptance:** changing a tier updates that row and the total, not the cheapest/priciest figures; cheapest is never above total and priciest never below it; the URL reproduces the same view when pasted into a new tab.
**Manual test:** switch each category through all tiers; toggle insurance off; copy the URL to a private window.

---

## M4: Thailand data

**Objective:** Thailand is selectable and estimates correctly, with no code changes beyond data.

**Files:** Create `features/estimator/data/thailand.ts`. Modify `features/estimator/data/index.ts`.

- [ ] **Step 1:** Add `thailand.ts` (currency THB, `lastVerified: null`) with the same fee list as Bali adapted to Thailand (visa or entry rules for Philippine passport holders to be verified, tourist fee if any, travel tax, exchange fees, transfers, optional insurance, eSIM, baggage).
- [ ] **Step 2:** Register it in `index.ts`. The existing data tests from M1 must pass for it with no test changes (this is the check that all airports and months are covered).
- [ ] **Step 3:** Run `pnpm test`, `pnpm lint`, `pnpm build`; manual test: estimate a Thailand trip.
- [ ] **Step 4:** Commit, push, open PR "M4: Thailand data". Stop.

**Acceptance:** Thailand appears in the form; its budget renders at all tiers; data tests pass. **Manual test:** CEB to Thailand, 3 travelers, 5 days; review the prices.

---

## M5: Override any line with an actual price

**Objective:** users replace an estimate with a real amount, shown as overridden.

**Files:** Modify `features/estimator/engine/types.ts`, `estimate.ts`, `estimate.test.ts`, `params.ts` (+ tests), `features/estimator/components/budget-lines.tsx`. Create `features/estimator/components/override-form.tsx`.

**Interfaces:** `TripInput.overrides?: Record<string, number>` (line id to PHP pesos, whole number). `Line.overridden: boolean`. Overridden lines count in the total. Cheapest and priciest keep the overridden amount in both. Query key `ov` as `id:amount` pairs separated by commas; invalid pairs are ignored.

- [ ] **Step 1: Failing tests:** `override replaces a line amount and marks it overridden`; `override applies to cheapest and priciest equally`; `override of unknown id is ignored`; `negative or non-integer override is ignored`; params round-trip for `ov`.
- [ ] **Step 2:** Run, FAIL. Implement. Run, PASS.
- [ ] **Step 3:** Add a small GET form per row ("Actual price") and a "reset" link; mark overridden rows.
- [ ] **Step 4:** Verify, commit, push, open PR "M5: price overrides". Stop.

**Acceptance:** entering 25000 for the flight changes the flight line and the total, cheapest and priciest shift by the same difference, reset restores the estimate. **Manual test:** override flight and one stay row; paste URL in a new tab.

---

## M6: Save budgets (login required)

**Objective:** a logged-in user saves a budget and reopens it later.

**Files:**
- Create: `supabase/migrations/<timestamp>_budgets.sql`, `app/plan/actions.ts`, `app/budgets/page.tsx`, `app/budgets/[id]/page.tsx`, `features/estimator/components/save-budget-button.tsx`
- Modify: `app/plan/page.tsx`

**Interfaces:** table `budgets(id uuid pk default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, name text not null, input jsonb not null, snapshot jsonb not null, share_token text unique null, created_at timestamptz default now())`. Row level security on; policies allow select, insert, update, delete only where `user_id = auth.uid()`. Server action `saveBudget(formData: FormData): Promise<void>` recomputes the estimate from the query string (never trusts client-sent totals), stores `input` and `snapshot` (the `Estimate` result), and redirects to `/budgets/<id>`. Unauthenticated callers are redirected to `/auth/login` with the original `/plan` URL preserved so the estimate survives sign-in.

- [ ] **Step 1:** Write the migration and apply it to the Supabase project (the founder runs the apply step or provides access; state which in the PR).
- [ ] **Step 2:** Implement `saveBudget`; list page shows the user's budgets (name, date, total); detail page renders the stored `snapshot`.
- [ ] **Step 3:** Verify manually, including with a second account. Run `pnpm lint`, `pnpm test`, `pnpm build`.
- [ ] **Step 4:** Commit, push, open PR "M6: save budgets". Stop.

**Acceptance:** logged-out save sends the user to login and back to the same estimate; saved budget appears in the list and opens; user B cannot see or fetch user A's budget by id (404 or empty). **Manual test:** save as user A, open `/budgets/<id>` logged in as user B.

---

## M7: Share link (frozen snapshot, can be stopped)

**Objective:** the owner shares a read-only link and can turn it off.

**Files:**
- Create: `supabase/migrations/<timestamp>_share_budget.sql`, `app/s/[token]/page.tsx`
- Modify: `app/budgets/[id]/page.tsx`, `app/budgets/actions.ts` (create), `lib/supabase/proxy.ts` (allow `/s` without login)

**Interfaces:** Postgres function `get_shared_budget(token text) returns table(name text, snapshot jsonb, created_at timestamptz)`, `security definer`, returns zero rows for unknown tokens, executable by `anon`. No anonymous select policy on `budgets`. Server actions `startSharing(id: string): Promise<void>` (generates a random token of at least 128 bits) and `stopSharing(id: string): Promise<void>` (sets `share_token` null). The shared page shows the snapshot as it was saved, with its saved date and the "unverified" labels, and a link to the home page.

- [ ] **Step 1:** Migration and function. **Step 2:** Actions and owner UI (copy link, stop sharing). **Step 3:** Public page returns `notFound()` when no row.
- [ ] **Step 4:** Verify logged out, then stop sharing and reload (expect 404). Run lint, test, build.
- [ ] **Step 5:** Commit, push, open PR "M7: share links". Stop.

**Acceptance:** the link opens logged out, shows the saved numbers even after price data changes, and returns 404 after "stop sharing" or for a random token. **Manual test:** share, open in a private window, stop sharing, reload.

---

## M8: Live exchange rates

**Objective:** replace placeholder rates with a daily-cached rate.

**Files:** Create `features/estimator/engine/rates-live.ts` with `getRates(): Promise<Rates>`. Modify `app/plan/page.tsx` and the budget detail page to use it. Keep `placeholderRates` as the fallback.

- [ ] **Step 1: Failing test** (mock `fetch`): `returns live rates when the fetch succeeds`; `returns placeholderRates when fetch rejects`; `returns placeholderRates when the response is malformed`.
- [ ] **Step 2:** Implement using a free, keyless source chosen by the implementer (state the choice and its terms in the PR), `fetch` with `next: { revalidate: 86400 }`, a short timeout, and the fallback.
- [ ] **Step 3:** Verify, commit, push, open PR "M8: live exchange rates". Stop.

**Acceptance:** the budget uses a current rate and still loads with the network blocked. **Manual test:** compare a line against a manual conversion; disconnect the network or break the URL and reload.

---

## Self-review notes

- Spec coverage: form (M2), tiers and range (M3), Thailand (M4), overrides (M5), save and share (M6, M7), exchange rates (M8), hidden costs and unverified labels (M1, M2), no-login estimate (M2), URL state (M2, M3, M5). Not in this plan, by design: "check live fares" link, domestic trips, admin UI.
- The starter-kit `proxy.ts` redirects every path except `/` to login, so M2 and M7 each add a public path.
