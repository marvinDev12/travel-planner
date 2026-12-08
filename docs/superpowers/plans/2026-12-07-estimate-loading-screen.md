# Estimate Loading Screen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show a loading screen with changing messages for at least 2.5 s after the user presses Estimate.

**Architecture:** `TripSearch` intercepts submit, opens a native `<dialog>` overlay, then calls `router.push` after 2.5 s. The form keeps `action="/plan"` and `method="get"`, so it still works without JavaScript.

**Tech Stack:** Next.js 16 App Router (`cacheComponents: true`), React 19, Tailwind 3, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-07-estimate-loading-screen-design.md`

## Global Constraints

- Minimum time on screen: 2500 ms. Message interval: 800 ms. The last message stays; no looping.
- Messages, in order: "Checking exchange rates…", "Pricing your stay…", "Adding food and transport…", "Totalling in pesos…".
- Screen readers hear "Calculating your budget" once, not each message.
- No new dependency. No change to the engine, query parameters or `/plan`.
- Reduced motion: plane still, text still changes (the global CSS rule already stops `animate-*`).
- Branch `feat/estimate-loading` from `feat/play-p7-as-built`, after the 3D plane asset is committed.

## Review Focus

- Back from `/plan`: Next keeps the home route alive, so the overlay must be closed and Estimate must work again.
- Leaving the page during the 2.5 s (Back, link): the pending navigation must not fire.
- Escape during loading: the overlay closes and navigation is cancelled.
- Double Enter or double click: exactly one navigation.
- JavaScript disabled: plain GET to `/plan` as today.

---

### Task 1: Loading overlay on Estimate

**Files:**
- Create: `features/estimator/plan-url.ts`, `features/estimator/plan-url.test.ts`
- Create: `features/estimator/components/calculating-screen.tsx`
- Modify: `features/estimator/components/trip-search.tsx` (`TripSearch`)
- Modify: `docs/design/design-direction.md` (as-built Home line)

**Interfaces:**
- Consumes: `components/scenes/airplane-3d.png`, `washGradient` from `@/components/page-wash`.
- Produces: `planUrl(form: FormData): string`; `CalculatingScreen({ onCancel }: { onCancel: () => void })`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";

import { planUrl } from "./plan-url";

describe("planUrl", () => {
  it("builds the same query a GET submit would", () => {
    const form = new FormData();
    form.set("dest", "bali");
    form.set("from", "MNL");
    form.set("start", "2027-01-10");
    form.set("end", "2027-01-15");
    form.set("n", "2");
    expect(planUrl(form)).toBe("/plan?dest=bali&from=MNL&start=2027-01-10&end=2027-01-15&n=2");
  });
});
```

- [ ] **Step 2:** Run `pnpm test plan-url`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `planUrl` with `URLSearchParams`, skipping non-string values. No `as`.
- [ ] **Step 4:** Run `pnpm test plan-url`. Expected: PASS.
- [ ] **Step 5:** Create `CalculatingScreen`: a full-viewport native `<dialog>` opened with `showModal()`, `washGradient` background, the plane image with `animate-bob`, the current message with `aria-hidden`, and an `sr-only` "Calculating your budget" that also labels the dialog. An 800 ms interval advances the message. The dialog's `cancel` event calls `onCancel`.
- [ ] **Step 6:** In `TripSearch`, on submit: `preventDefault`, ignore if already loading, store `planUrl(new FormData(form))`, render `CalculatingScreen`. One effect keyed on that URL starts a 2500 ms timeout that calls `router.push(url)`; it also cancels on `popstate`, and its cleanup clears both. A second effect with `[]` dependencies sets the URL to `null` in its cleanup, which runs when Next hides or unmounts the route. `onCancel` sets the URL to `null`.
- [ ] **Step 7:** Add one sentence about the loading screen to the as-built Home line in `docs/design/design-direction.md`.
- [ ] **Step 8:** Verify with Playwright at 390 and 1280: overlay appears, message changes, `/plan` loads after at least 2.5 s; Back shows no overlay and a second Estimate works; Escape stays on `/`; double click gives one history entry; with JavaScript disabled the `<noscript>` form still reaches `/plan`.
- [ ] **Step 9:** Run `pnpm lint`, `pnpm typecheck`, `pnpm deps`, `pnpm test`, `pnpm build`. Expected: all pass (known lint errors only in git-ignored `.agents/skills`).
- [ ] **Step 10:** Commit: "Show a calculating screen after Estimate".
