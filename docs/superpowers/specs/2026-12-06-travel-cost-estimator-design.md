# Travel Cost Estimator & Budget Planner (MVP) - Design

Date: 2026-12-06. Status: draft, awaiting approval.

## Intent and why

Filipino DIY travelers going abroad cannot tell what a trip will really cost. Prices are scattered across platforms and chatbots, and many costs are overlooked. The founder's own Bali trip showed the sharper problem: prices in a destination split into two groups, cheap local places and expensive popular places, and what people see online (social media, blogs, chatbots) is mostly the expensive group. A single average per category misleads.

The MVP generates a realistic, itemized trip budget in PHP, shows it as a range (cheapest to priciest), lets the user choose a spending style per category, lets them replace estimates with real bookings, and lets them share the budget by link.

Long-term vision (not in scope now): itinerary planning, group collaboration, travel readiness and documents.

## Goals

- A traveler gets a believable itemized budget for Bali or Thailand in under two minutes, without logging in.
- Every category shows tiers (local, mid, popular) so the user sees the price gap and why it exists.
- Costs Filipinos commonly miss are included automatically and labeled (see Data).
- The user can override any line with an actual price, and share a read-only link.
- Ship fast, validate with real users, then add destinations as data-only changes.

## Non-goals (for the MVP)

- Live flight or hotel prices from any API. Flights are a typical range by route and month, replaced by the user's real fare.
- Domestic Philippine trips, and destinations other than Bali and Thailand.
- Itinerary building, group editing, document checklists, payments, bookings.
- Admin UI for editing prices. Prices change through pull requests.
- Monetization. The MVP is free. Affiliate links on booking lines are a likely later step, decided after real users exist.

## Anti-goals

- A falsely precise single total. If the output looks exact but is wrong, users stop trusting it.
- Unreviewed AI-generated prices shown as fact. Anything unreviewed is labeled "estimate, unverified".
- Heavy upfront data work that delays launch.

## Constraints

- Existing codebase: Next.js 15 App Router, React 19, Tailwind 3, shadcn/ui, Supabase auth (email/password) via @supabase/ssr, pnpm. It has no commits, no database tables, and no tests yet. The home page and /protected are still starter-kit tutorial content.
- Low operating cost. The only external dependency is a free exchange-rate source, cached daily.
- Each pull request has one objective, is independently reviewable, and leaves the app working. Work stops after each milestone for review.

## Product experience

1. **Trip form (no login):** departure airport (Manila, Cebu, Clark, Davao), destination (Bali or Thailand), dates, number of travelers.
2. **Budget screen (agreed layout "B"):** one row per category (stay, food, local transport, activities, plus automatic hidden costs and the flight). Each row has a tier picker (local, mid, popular) and the amount for that tier. Hidden costs are automatic. A summary line shows the total for the current choices plus "cheapest" and "priciest" totals. Tapping a row explains what the tier means, for example "warung meals vs beach club".
3. **Adjust:** the user can replace any line with an actual amount, such as a real booking. Overridden lines are marked.
4. **Save and share (login required):** saving creates a budget tied to the account. A share link shows a read-only view to anyone.

## Data

- **Source of truth for prices:** typed JSON or TypeScript files in the repo, one per destination. Each price record has a category, tier, amount, currency, unit (per night, per meal, per day, per person), a short explanation, and a `lastVerified` date.
- **Seeding:** AI-drafted ranges, reviewed and corrected by the founder, who has visited both Bali and Thailand. Anything not reviewed carries an "unverified" flag shown in the UI.
- **Hidden and Philippines-specific costs (each to be verified against an official source before inclusion):** Philippine travel tax and its exemptions, visa or entry fees, tourist levies such as Bali's, exchange-rate spread and ATM or card fees, eSIM or roaming, travel insurance, baggage add-ons, airport transfers.
- **Flights:** a typical range by departure airport, destination and month, treated as data like the rest. The user's real fare replaces it.
- **Exchange rates:** fetched from a free rate source and cached for a day. Money is stored as integer centavos in PHP.
- **User data in Supabase:** saved budgets (inputs, tier choices, overrides) and share tokens.

## Approaches considered

- **A. Price data in repo files, user budgets in Supabase (chosen).** Reviewable through pull requests, no admin UI, fastest. Prices need a deploy to change.
- **B. Price data in Supabase tables with an admin screen.** Live editing, but adds an admin UI, access rules and migrations before any user exists.
- **C. Google Sheet imported into the repo.** Easier to edit, but adds a sync step.

Data sourcing alternatives: fully hand-researched (slow), crowdsourced from users' actual spend (needs users first, planned for later), AI-drafted and human-verified (chosen to seed). APIs were evaluated and rejected for the MVP: Amadeus Self-Service was reported shut down in July 2026, Skyscanner API access is partner-gated, and Numbeo's paid API gives city averages with no tiers. Those findings come from a quick search, not a deep check.

## Decided by the founder

- Abroad trips only, Bali and Thailand first, both visited by the founder.
- Layout B (tier picker per category) with a cheapest/priciest summary line.
- Approach A for data.
- Minimal pull requests, one objective each, stop for review after each.
- A shared link is a frozen snapshot of the budget at save time, and the owner can turn it off with a "stop sharing" action.
- The MVP is validated with a closed group, not publicly, so it ships with prices labeled "unverified" while the founder verifies them with that group.

## My calls (not yet confirmed by the founder)

- No login for estimating, login to save and share.
- Flights as manual input with a typical range.
- Free MVP, no pricing tiers yet.
- The `.superpowers/` folder (mockups) should be gitignored.
- "Cheapest" is every row at its lowest tier, "priciest" is every row at its highest tier. Flight and automatic hidden costs have no tiers and are the same in both. Optional hidden costs (insurance, eSIM, baggage) are toggles on the budget screen, on by default.
- Scaling rules: stay is priced per room per night with two travelers per room (rounded up); food, local transport and activities are per person per day; trip length comes from the dates. Season only affects flights in the MVP. Rules live in each price record's unit field.
- Travel tax uses the standard rate, with a note that exemptions (for example OFWs and children) may apply. No extra form fields in the MVP.
- Price data is authored in its local currency. The estimate function takes an exchange rate as an argument. Until the exchange-rate milestone, a fixed placeholder rate in the repo is used.
- Milestone 1 data is AI-drafted and marked unverified. Founder review does not block milestones (confirmed), but the "unverified" label stays until each price is reviewed.
- Trip inputs live in the URL, so an in-progress estimate survives signup and email confirmation.

## Left to the builder

- Exact file format and folder layout for price data, and the estimate function's interface.
- Database schema and access rules for saved budgets and share tokens.
- Which free exchange-rate source to use.
- Test setup (none exists yet): at minimum, unit tests for the estimate function.
- Replacing the starter-kit home page and /protected content.
- Milestone breakdown. Suggested order: (1) estimate function plus Bali data and tests, no UI; (2) trip form and budget screen for Bali; (3) tier picker and cheapest/priciest line; (4) Thailand data; (5) overrides; (6) save budgets; (7) share link; (8) exchange rates.
