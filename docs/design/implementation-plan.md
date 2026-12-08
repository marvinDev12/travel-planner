# Implementation plan: Biyahe redesign

Direction: [design-direction.md](design-direction.md). Branch strategy follows AGENTS.md: one milestone, one branch, one small pull request, stacked on the previous milestone. All milestones must pass `pnpm lint`, `pnpm typecheck`, `pnpm deps`, `pnpm test` and `pnpm build`, and must be checked at 390 px and 1280 px in a browser.

Constraints for every milestone: the estimate engine, data contracts, validation, URL parameters, server actions and RLS stay unchanged. The trip stays in the URL, so tier changes, fee removal and price overrides remain plain links and GET forms (no client state). No new dependencies. Business logic does not import React or Next.js.

## Before milestone 1

The prototype lives only in the working tree and must never be committed.
- Delete `app/proto/`.
- Revert the temporary `/proto` line in `lib/supabase/proxy.ts`.
- Do not commit the lines `next dev` appends to `AGENTS.md`, or `.playwright-mcp/`.

## Decisions (resolved)

1. **Destination airport code (M3):** add an `airport` field to `DestinationData` (Bali: DPS; set Thailand's per its data). This is a small data-contract addition, approved. Cover it with the existing destinations data test.
2. **Unverified notice (M5):** one notice per page plus a small marker inside the opened line; no badge on each row. Approved.
3. **Dark mode (M1):** remove the toggle and provider only. Leave `next-themes` installed.
4. **Mobile sticky bar (M7):** "Save budget" links down to the save form. Approved.

## Milestones

### M1. Foundation: fonts, tokens, light only
- Load Bricolage Grotesque and Figtree in `app/layout.tsx`; set real metadata title and description (it still says "Next.js and Supabase Starter Kit").
- Replace the shadcn variables in `app/globals.css` with the tokens in the design doc (category colors reuse `--chart-1` to `--chart-5`); remove the `.dark` block and the theme switcher/provider.
- Align `Button`, `Input`, `Badge` and `Card` defaults with the design: 48 px controls, 12 px radius. The amber call-to-action variant is added in M2, where it is first used.
- Acceptance: every existing page renders in the new palette with readable contrast; no layout regressions on auth pages; no dark-mode UI remains.
- Test: lint, types, deps, tests, build; screenshot home, plan, login, budgets.

### M2. Home screen
- Restyle `TripForm` (same fields, same GET to `/plan`) with the route/details divider and panel.
- Replace the starter nav and footer ("Powered by Supabase", theme icon) with a wordmark header. Keep the auth button and env-var warning working.
- Acceptance: form submits as before; heading and panel match the prototype at both widths; keyboard order unchanged.

### M3. Plan header: ticket and total
- Add a server component for the ticket (route, dates, nights, travelers, total, range sentence) using values already on `input` and `estimate`. Uses the new `airport` field (decision 1).
- Replace the plain heading and sentence in `app/plan/page.tsx`.
- Acceptance: numbers equal the previous page's total, cheapest and priciest; a unit test covers the range sentence formatting if it lives in a helper.

### M4. Composition bar
- Add a server component that turns `estimate.lines` into six groups (stay, food, transport, activities, flight, fees) and renders the bar and legend. Grouping and percentage rounding go in a pure function with unit tests, including a zero or overridden amount and percentages that must sum sensibly.
- Acceptance: bar label text matches the legend; the order on mobile (below the list) and desktop (sticky left column) matches the design.

### M5. Line list: accordions and level selector
- Rebuild `BudgetLines` rows as native `<details name="…">` accordions so one opens at a time without client JS. Restyle `TierPicker` as the segmented control (links with `aria-current`). Each option shows that level's price, computed on the server by calling the existing `estimate` with the level changed, not by duplicating engine rules.
- Restyle `OverrideForm` and the "your price" state inside the open panel.
- Add the unverified notice per decision 2.
- Acceptance: choosing a level, entering and resetting an actual price, and removing or adding fees all behave exactly as before (URL parameters unchanged); each option's price equals the line amount after choosing it. Add a test for the per-level price helper.

### M6. Flight, fees and totals
- Restyle the flight row and the fees accordion with subtotal; keep "Remove" and "add back" as links, presented as the include checkbox pattern only if it can stay a link or GET form. Otherwise keep the links and restyle them.
- Acceptance: fee totals and removed-fee behavior are unchanged.

### M7. Mobile sticky bar and save
- Add the fixed bottom bar (total, range, "Save budget") for widths below 1024 px with safe-area padding, and place the save form per decision 4.
- Acceptance: the bar never covers the last line or the save form; hidden at 1024 px and up.

### M8. Saved and shared screens
- Apply the same patterns to `app/budgets`, `app/budgets/[id]`, `SnapshotView`, `SharePanel` and `SaveBudgetForm`, reusing the ticket and line components. No change to actions, RLS or snapshot parsing.
- Acceptance: owner view, shared view and the signed-out share link render with identical numbers to before.

### M9. Polish and accessibility pass
- Run through the accessibility list in the design doc on every screen: keyboard-only, 200% zoom, 320 px width, reduced motion, screen-reader labels for the bar, radio groups and accordions.
- Update `docs/design/` where the build departed from the plan.

## Risks and assumptions
- The prototype used client state; production deliberately keeps URL state, so each tier change is a server round trip. This matches today's behavior but may feel slower than the prototype.
- Showing every level's price needs three extra estimate calls per category on the server. They are pure and cheap, but should be measured in M5.
- Browser date inputs show the user's browser locale format; the design does not change that.

## Status

M1 to M9 are implemented as stacked pull requests (M1 on top of the MVP stack). Known follow-ups: the flight note still shows raw numbers from the engine; saved snapshots carry no route or dates; a final manual pass on a physical iOS device and with a screen reader has not been done.
