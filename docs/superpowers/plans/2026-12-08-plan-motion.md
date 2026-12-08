# Plan Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sliding tier highlight, and a slower loading screen that hands off to a rendered budget.

**Architecture:** TierPicker becomes a small client component with its own selected state. The loading screen state moves to a provider in the root layout; the plan page signals when it has rendered.

**Tech Stack:** Next.js 16, React 19, Tailwind 3.

**Spec:** docs/superpowers/specs/2026-12-08-plan-motion-design.md

## Global Constraints
- MESSAGE_MS = 1500, MIN_LOADING_MS = 6000.
- No new dependencies. Existing reduced-motion CSS in app/globals.css disables transitions.
- Do not commit the pre-existing AGENTS.md change or .playwright-mcp/.
- Vitest has no DOM, so behavior is verified in the browser (Playwright).

## Review Focus
1. Tier tap on /plan: the row stays open, no blank flash, and the highlight does not remount (a remount would not slide).
2. Back/forward after tier taps: highlight matches the URL.
3. Second estimate in one session (Next keeps routes alive): screen shows again and closes again.
4. Escape or Back during the screen: no later navigation, Estimate still works.
5. Rates unavailable: screen closes and the alert is visible.

---

### Task 1: Sliding tier highlight
**Files:** Modify features/estimator/components/tier-picker.tsx, budget-lines.tsx

**Interfaces:** Produces `TierPicker({ label, current, hrefs, amounts })` with `hrefs: Record<Tier, string>` (a function cannot cross into a client component).

- [ ] Add "use client". Keep `selected` state, reset when `current` changes. Set it in each Link's `onNavigate`, so ctrl-click does not move it. `aria-current` follows `selected`.
- [ ] Render one aria-hidden `bg-primary` pill behind the links, one column wide, moved with translateX by the selected index, `transition-transform duration-300 ease-out`. Links keep the text color change.
- [ ] BudgetLines builds `hrefs` with the existing `hrefFor` logic.
- [ ] Browser: tap local, mid, popular. Pill slides; Review Focus 1 and 2 pass.
- [ ] Commit "Slide the tier highlight between pills".

### Task 2: Loading screen handoff
**Files:** Create features/estimator/components/calculating-provider.tsx. Modify calculating-screen.tsx, trip-search.tsx, app/layout.tsx, app/plan/page.tsx

**Interfaces:** Produces `CalculatingProvider({ children })`, `useCalculating(): { start(url: string): void }`, `PlanReady(): null`.

- [ ] MESSAGE_MS = 1500.
- [ ] Move `useDelayedPlan`'s timer and popstate logic into the provider with MIN_LOADING_MS = 6000. It renders CalculatingScreen and stays up after `router.push`. Drop the unmount reset that closed it when the home route was hidden.
- [ ] `PlanReady` closes the screen from an effect, only after the push happened.
- [ ] TripSearch calls `start(planUrl(new FormData(...)))`. Layout wraps children in the provider.
- [ ] Plan page: `fallback={null}`; render `PlanReady` in both the budget and the rates-unavailable returns.
- [ ] Browser: estimate from home. Messages change every 1.5 s, budget is visible when the screen closes; Review Focus 3, 4, 5 pass (5 by code reading if rates cannot be forced).
- [ ] Run `pnpm lint && pnpm typecheck && pnpm deps && pnpm test && pnpm build`. All pass.
- [ ] Commit "Keep the loading screen until the budget renders".
