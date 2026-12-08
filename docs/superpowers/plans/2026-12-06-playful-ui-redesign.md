# Playful tourism UI redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the whole app (home, auth, plan, budgets, saved and shared screens) into the approved playful, tourism-feel direction: animated SVG scenes, an Airbnb-style search bar, custom dropdowns and popovers, card-less split auth screens, and consistent hover, press and focus feedback.

**Architecture:** Presentation only. Shared primitives (`components/ui/`) and two illustration components (`components/scenes/`) carry the new look; screens compose them. The home form becomes one small client component whose popovers write real named fields into the same GET form; a `<noscript>` copy of today's plain form keeps no-JS submission working. Motion is CSS only and stops under `prefers-reduced-motion`.

**Tech Stack:** Next.js 16 (`cacheComponents: true`), React 19, Tailwind 3, shadcn/ui, Radix (new: `@radix-ui/react-select`, `@radix-ui/react-popover`), lucide-react, Vitest, pnpm.

**Spec:** docs/superpowers/specs/2026-12-06-playful-ui-redesign-design.md (visual guide: docs/design/mockups/playful-direction.html)

## Global Constraints

- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next code (AGENTS.md).
- Engine, price data, URL parameter names (`dest`, `from`, `start`, `end`, `n`), validation (`features/estimator/params.ts`), server actions, database and RLS do not change.
- The only new dependencies are `@radix-ui/react-select` and `@radix-ui/react-popover`. No animation library. Ask before adding anything else.
- Motion is CSS keyframes and transitions only and must stop under `prefers-reduced-motion`. Nothing loops on the plan, budgets, saved or shared screens; those get short entrance fades only.
- No native `<select>` in the UI. The single exception is the `<noscript>` fallback form.
- Contrast: 4.5:1 text, 3:1 UI boundaries. Interactive targets at least 44 by 44 px with 8 px between. Visible focus on everything. Layout survives 320 px width and 200% zoom with no horizontal scroll.
- Server components by default; `"use client"` only where state, effects or browser APIs are needed, kept small. `components/ui/` and `lib/` must not import from `features/` or `app/`.
- Light only. Fonts: Bricolage Grotesque (display) and Figtree (body). Amounts use `tabular-nums`. Files are kebab-case, imports use `@/`. No `any`, no suppressions.
- One task is one branch and one PR, stacked on the previous one. Branch names `feat/play-pN-<name>`, first one from `feat/design-m10-shared-polish`. After opening a PR, stop and wait for the owner's review. Never merge.
- Every PR must pass `pnpm lint`, `pnpm typecheck`, `pnpm deps`, `pnpm test`, `pnpm build`, and include screenshots at 390 px and 1280 px of each changed screen (dev server plus the playwright browser tools).
- Commit messages are imperative and end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. PR bodies end with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.

## Review Focus

- Departure changed to a date on or after the current return date: the return must reset to the day after departure, never submit `end <= start` (pinned in Task 3).
- `/?dest=<garbage>` on the home page: falls back to the first destination, never throws (Task 3).
- JavaScript off: the home page still shows a form that submits the same five parameters (Task 3, manual check).
- Reduced motion: every ambient animation stops (Task 1 pins it with a test).
- Popovers on a 320 px screen stay inside the viewport and close on Escape; the keyboard can reach and operate every segment (Task 3).

---

### Task 1: Foundation: docs, coral token, motion utilities, contrast check

**Branch:** `feat/play-p1-foundation`

**Files:**
- Modify: `docs/design/design-direction.md` (reverse "no decoration without information", "not a travel brochure", the chevron-only motion rule and the gradient ban for scenes; add `--coral`, the motion rules and a pointer to the mockup)
- Modify: `app/globals.css`, `tailwind.config.ts`
- Create: `lib/contrast.ts`, `lib/contrast.test.ts`, `lib/motion-css.test.ts`

**Interfaces:**
- Produces: Tailwind color `coral` (token `--coral`); animation utilities `animate-drift`, `animate-fly`, `animate-sun`, `animate-wave`, `animate-bob`, `animate-rise` (entrance fade, one-shot); `contrastRatio(foregroundHex: string, backgroundHex: string): number`.

- [ ] **Step 1: Write failing tests.** `lib/contrast.test.ts`: `contrastRatio("#000000","#FFFFFF")` is 21; ink `#0A2A33` on sun `#FFB000` is at least 4.5; white on tide `#0E4F5C` is at least 4.5; the coral text color on cream `#FFF8EC` and on white is at least 4.5. `lib/motion-css.test.ts`: reads `app/globals.css` and asserts it contains `@media (prefers-reduced-motion: reduce)` and that inside it `animation: none` is applied to the scene and animate-* classes.
- [ ] **Step 2: Run `pnpm test lib`** and expect FAIL (module and token missing).
- [ ] **Step 3: Implement** `contrastRatio` per WCAG relative luminance. Add `--coral` to `:root` in HSL form and choose the lightest coral shade that passes 4.5:1 on cream and white (start from mockup `#FF6F59`, darken as needed). Add `coral` to the Tailwind colors and the six keyframes and animation utilities to `tailwind.config.ts`, durations as in the mockup (clouds 40 s, plane 18 s, sun 40 s, wave 14 s, bob 3 s, rise 0.5 s). Add the reduced-motion media query to `globals.css`.
- [ ] **Step 4: Update `docs/design/design-direction.md`** as listed under Files.
- [ ] **Step 5: Run all five checks.** Expected: all pass.
- [ ] **Step 6: Commit** `Add coral token, motion utilities and contrast check`; open PR.

### Task 2: Shared primitives: field, select, popover, buttons

**Branch:** `feat/play-p2-primitives`

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml` (`pnpm add @radix-ui/react-select @radix-ui/react-popover`)
- Modify: `components/ui/input.tsx`, `components/ui/button.tsx`, `components/ui/label.tsx`, `components/ui/checkbox.tsx`, `components/ui/badge.tsx`, `components/ui/card.tsx` only where needed for the new look
- Create: `components/ui/select.tsx`, `components/ui/popover.tsx`, `components/ui/floating-field.tsx`

**Interfaces:**
- Produces: `Select, SelectTrigger, SelectValue, SelectContent, SelectItem` (shadcn-style wrappers over Radix, same prop names as Radix, trigger 56 px tall, 16 px radius, lucide `ChevronDown`, content animates in with 180 ms fade and scale); `Popover, PopoverTrigger, PopoverContent` (content has `collisionPadding={12}` and `max-w-[calc(100vw-24px)]`); `FloatingField(props: React.ComponentProps<"input"> & { label: string })` — an `<input>` with a floating label that rises when focused or filled (uses `placeholder=" "` and the `peer` pattern), 60 px tall, 18 px radius, glow focus ring.
- Button gains: a `cta` variant with a 4 px darker amber bottom shadow that lifts 2 px on hover and drops on active; all variants get `active:translate-y-px`. `Input` gains hover border and a 5 px glow ring on focus.

- [ ] **Step 1: Add the two Radix packages** and confirm `pnpm deps` still passes.
- [ ] **Step 2: Implement the primitives** to the interfaces above, matching the mockup and the existing shadcn file style.
- [ ] **Step 3: Verify visually.** Temporarily render each primitive on any page, take 390 px and 1280 px screenshots, then remove the scratch code before committing.
- [ ] **Step 4: Run all five checks.** Expected: all pass.
- [ ] **Step 5: Commit** `Add select, popover and floating field primitives`; open PR.

### Task 3: Scenes, site header and the home search bar

**Branch:** `feat/play-p3-home`

**Files:**
- Create: `components/scenes/hero-scene.tsx`, `components/scenes/auth-scene.tsx`, `components/site-header.tsx`
- Create: `features/estimator/trip-dates.ts`, `features/estimator/trip-dates.test.ts`, `features/estimator/initial-destination.ts`, `features/estimator/initial-destination.test.ts`
- Create: `features/estimator/components/trip-search.tsx` (client), `features/estimator/components/trip-form-basic.tsx`
- Modify: `features/estimator/components/trip-form.tsx`, `app/page.tsx`

**Interfaces:**
- Produces: `HeroScene()` and `AuthScene()` server components rendering decorative SVG (`aria-hidden`, no text) that use the `animate-*` utilities from Task 1: sky gradient, drifting clouds, a plane crossing, a slow sun, two moving wave layers (HeroScene); a sunset with the same sun, cloud and plane (AuthScene). Both fill their parent (`absolute inset-0`). `SiteHeader()` (server; wordmark link, `AuthButton` in `Suspense`, `EnvVarWarning` when `!hasEnvVars`, as in today's `app/page.tsx`).
- `addNights(startIso: string, nights: number): string` and `dayAfter(startIso: string): string`, both returning ISO `YYYY-MM-DD`, computed in UTC.
- `initialDestination(raw: string | null): string` returns `raw` when it is a key of `destinations`, otherwise the first key.
- `TripSearch()` (client): Airbnb-style bar with Where (Select over `destinations`), From (Select over the four airports, defaults MNL), When (Popover with Departure and Return date inputs plus chips "Weekend, 3 nights", "5 nights", "1 week", "10 nights", "2 weeks"), Who (Popover stepper, number 1 to 20, default 2), and the amber Estimate submit. State is controlled; values are written into named fields `dest`, `from`, `start`, `end`, `n` (hidden inputs where a custom control is shown) inside `<form action="/plan" method="get">`. Initial destination comes from `initialDestination(useSearchParams().get("dest"))`.
- `TripForm()` renders `<TripSearch />` inside `Suspense` and `<noscript><TripFormBasic /></noscript>`; `TripFormBasic` is today's `TripForm` body unchanged.

- [ ] **Step 1: Write failing tests.** `trip-dates.test.ts`: `addNights("2027-02-10", 7)` is `"2027-02-17"`; `addNights("2026-12-28", 7)` is `"2027-01-04"`; `addNights("2028-02-28", 1)` is `"2028-02-29"`; `dayAfter("2026-12-31")` is `"2027-01-01"`. `initial-destination.test.ts`: `initialDestination("thailand")` is `"thailand"`; `initialDestination("nope")`, `initialDestination("")` and `initialDestination(null)` return the first key of `destinations`.
- [ ] **Step 2: Run `pnpm test features/estimator`.** Expected: FAIL (modules missing).
- [ ] **Step 3: Implement the two helpers** to the interfaces. `addNights` builds a UTC date from the parts and uses `setUTCDate`.
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: Implement `HeroScene`, `AuthScene`, `SiteHeader`** to the interfaces, art as in the mockup but as SVG with token colors, lucide or drawn shapes instead of emoji.
- [ ] **Step 6: Implement `TripSearch`, `TripFormBasic`, `TripForm`.** Rule: when Departure changes and the current Return is empty or not after it, set Return to `dayAfter(start)`; the Return input's `min` is `dayAfter(start)`; a chip sets Return to `addNights(start, N)` and is disabled until Departure is set. The Estimate button is disabled until `start` and `end` are set. Popovers close on Escape, are Tab-reachable, and each segment shows its current value as text. On mobile the bar stacks to one column of full-width segments.
- [ ] **Step 7: Rebuild `app/page.tsx`:** `SiteHeader`, hero with `HeroScene`, headline and the bar, then destination cards (SVG art, destination name, one short description line, no prices) linking to `/?dest=<id>#search`, and the three-step "How it works" row. Only destinations that exist in `destinations` get a card.
- [ ] **Step 8: Manual checks and screenshots:** 390 px and 1280 px; 320 px with a popover open (inside viewport); Tab and Escape through all segments; JavaScript disabled in the browser shows the basic form and submitting reaches `/plan` with the five parameters; `/?dest=thailand` preselects Thailand; `/?dest=zzz` shows the first destination; reduced-motion emulation stops the scene.
- [ ] **Step 9: Run all five checks.** Expected: all pass.
- [ ] **Step 10: Commit** `Redesign home with animated scene and search bar`; open PR.

### Task 4: Auth screens

**Branch:** `feat/play-p4-auth`

**Files:**
- Create: `components/auth-shell.tsx`
- Modify: `components/login-form.tsx`, `components/sign-up-form.tsx`, `components/forgot-password-form.tsx`, `components/update-password-form.tsx`
- Modify: `app/auth/login/page.tsx`, `app/auth/sign-up/page.tsx`, `app/auth/forgot-password/page.tsx`, `app/auth/update-password/page.tsx`, `app/auth/sign-up-success/page.tsx`, `app/auth/error/page.tsx`

**Interfaces:**
- Consumes: `AuthScene`, `SiteHeader` (Task 3); `FloatingField`, `Button` (Task 2).
- Produces: `AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode })`: split layout, scene on the left (a 200 px strip with the title overlaid on mobile), form column on the right with no `Card`.

- [ ] **Step 1: Implement `AuthShell`.**
- [ ] **Step 2: Update the four forms and two static pages** to render inside `AuthShell` with `FloatingField` inputs and the `cta` button. Do not change handlers, Supabase calls, `safeNextPath` use, redirects or error handling. Error text stays inline under the fields in destructive color with `role="alert"`. Remove `Card` imports from these files.
- [ ] **Step 3: Manual checks:** sign in with a wrong password (error shows), sign-up with mismatched passwords, login with `?next=/budgets` still redirects there, keyboard order, 320 px, screenshots of all six screens at 390 px and 1280 px.
- [ ] **Step 4: Run all five checks.** Expected: all pass.
- [ ] **Step 5: Commit** `Redesign auth screens with split layout`; open PR.

### Task 5: Plan screen

**Branch:** `feat/play-p5-plan`

**Files:**
- Modify: `app/plan/page.tsx`, `features/estimator/components/trip-ticket.tsx`, `budget-lines.tsx`, `fixed-lines.tsx`, `tier-picker.tsx`, `composition-bar.tsx`, `total-bar.tsx`, `save-budget-form.tsx`, `override-form.tsx`

- [ ] **Step 1: Restyle without changing structure or links.** Page background with the sky-to-cream wash and `SiteHeader`; the ticket gains a small decorative scene strip (reuse `AuthScene` clipped, or a smaller SVG) and keeps route, total and range sentence; accordion rows, tier segments, buttons and inputs get the new hover, press and focus states and `FloatingField` where a labelled input exists; sections enter with `animate-rise` (staggered with `animation-delay`); no looping motion.
- [ ] **Step 2: Confirm the data is unchanged:** for one saved trip URL compare total, cheapest, priciest and every line amount before and after (note the values in the PR).
- [ ] **Step 3: Manual checks and screenshots** at 390 px, 1280 px and 320 px, sticky bar at the bottom on mobile, tier links, fee remove and add back, override entry.
- [ ] **Step 4: Run all five checks.** Expected: all pass.
- [ ] **Step 5: Commit** `Restyle plan screen`; open PR.

### Task 6: Budgets, saved and shared screens, protected page

**Branch:** `feat/play-p6-saved-shared`

**Files:**
- Modify: `app/budgets/page.tsx`, `app/budgets/[id]/page.tsx`, `app/s/[token]/page.tsx`, `app/protected/page.tsx`, `app/protected/layout.tsx`, `features/estimator/components/snapshot-view.tsx`, `share-panel.tsx`, `snapshot-ticket.tsx`

- [ ] **Step 1: Restyle** with the same page wash, `SiteHeader`, list rows that lift on hover with a plane icon, an illustrated empty state for "No saved budgets yet", and the shared pass of motion rules from Task 5. No data or action changes.
- [ ] **Step 2: Manual checks:** empty list, list with budgets, saved budget, share on and off, shared link while signed out; screenshots at 390 px and 1280 px.
- [ ] **Step 3: Run all five checks.** Expected: all pass.
- [ ] **Step 4: Commit** `Restyle budgets, saved and shared screens`; open PR.

### Task 7: Final sweep and as-built docs

**Branch:** `feat/play-p7-as-built`

**Files:**
- Modify: `docs/design/design-direction.md` (as-built section for this redesign), `README.md` only if it describes the old look

- [ ] **Step 1: Contrast and a11y pass.** List every new color pairing with its ratio from `contrastRatio`; check focus visibility, 44 px targets, 200% zoom and reduced-motion on each screen; fix anything that fails in the smallest possible change.
- [ ] **Step 2: Grep for leftovers:** no native `<select>` outside `trip-form-basic.tsx`, no unused `Card` imports, no emoji used as art, no scratch code.
- [ ] **Step 3: Write the as-built section** and any deviations from the spec.
- [ ] **Step 4: Run all five checks.** Expected: all pass.
- [ ] **Step 5: Commit** `Document the playful redesign as built`; open PR.

---

## Self-review

- **Spec coverage:** goals map to Tasks 3 (home, search bar, scene, cards), 2 (primitives, selects), 4 (auth), 5 and 6 (plan, budgets, saved, shared), 1 and 7 (docs, tokens, contrast). Constraints map to Global Constraints. "My calls" (real dates with chips, single traveler count, contrast over mockup, docs first, done criteria, `cacheComponents`) are in Tasks 1 and 3 and the Global Constraints.
- **One addition beyond the spec:** the `<noscript>` basic form, needed to honor the "works without JavaScript" anti-goal because Radix controls need JavaScript. It is the only place a native `<select>` remains.
- **Cache note:** Task 3 reads `useSearchParams` in a client component under `Suspense`, the same pattern as `LoginForm`; confirm against `node_modules/next/dist/docs/` that the home page still prerenders its shell.
